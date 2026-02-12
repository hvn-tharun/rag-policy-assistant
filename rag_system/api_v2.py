"""Complete REST API for React Frontend Integration."""

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from pathlib import Path
import time
import uuid
import shutil

from app.rag_pipeline import RAGPipeline
from app.logger import setup_logger
from app.document_loader import DocumentScanner
from app.config import DATA_DIR
from app.auth import (
    user_db,
    create_access_token,
    decode_access_token,
    get_password_hash,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

# Initialize
app = FastAPI(
    title="RAGify API v2",
    description="Complete API for React frontend integration",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS - Configure for your frontend URL
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # React dev server
        "http://localhost:5173",  # Vite dev server
        "http://localhost:8080",  # Alternative
        # Add your production URL here
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()
logger = setup_logger(__name__)

# Global state
pipeline = None
query_history = []  # In-memory for now, use DB in production
sessions = {}  # session_id -> {user_id, queries, created_at}

# ============================================================================
# Pydantic Models
# ============================================================================

class QueryRequest(BaseModel):
    """Query request with optional filters."""
    question: str = Field(..., min_length=3, max_length=500)
    filters: Optional[Dict[str, Any]] = None
    session_id: Optional[str] = None
    include_sources: bool = True


class Source(BaseModel):
    """Source document information."""
    document_name: str
    page_number: int
    category: str
    relevance_score: float
    excerpt: str
    policy_id: Optional[str] = None


class QueryResponse(BaseModel):
    """Enhanced query response with sources."""
    query_id: str
    answer: str
    sources: List[Source]
    processing_time: float
    confidence: float
    timestamp: str
    session_id: Optional[str] = None


class Document(BaseModel):
    """Document metadata."""
    id: str
    filename: str
    category: str
    size_mb: float
    pages: Optional[int] = None
    policy_id: Optional[str] = None
    last_modified: str
    indexed_at: str
    status: str  # "indexed", "processing", "error"


class DocumentList(BaseModel):
    """List of documents with pagination."""
    documents: List[Document]
    total: int
    page: int
    page_size: int


class UploadResponse(BaseModel):
    """Document upload response."""
    document_id: str
    filename: str
    status: str
    message: str


class HistoryItem(BaseModel):
    """Query history item."""
    query_id: str
    question: str
    answer: str
    timestamp: str
    processing_time: float
    success: bool


class HistoryResponse(BaseModel):
    """Query history response."""
    history: List[HistoryItem]
    total: int


class Analytics(BaseModel):
    """System analytics."""
    total_documents: int
    total_chunks: int
    by_category: Dict[str, int]
    by_extension: Dict[str, int]
    total_size_mb: float
    total_queries: int
    avg_response_time: float
    success_rate: float


class CategoryInfo(BaseModel):
    """Category information."""
    name: str
    document_count: int
    total_size_mb: float


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    version: str
    documents_indexed: int
    uptime_seconds: float
    timestamp: str


class ErrorResponse(BaseModel):
    """Error response."""
    error: str
    detail: str
    timestamp: str


# ============================================================================
# Startup/Shutdown
# ============================================================================

start_time = time.time()

@app.on_event("startup")
async def startup_event():
    """Initialize pipeline on startup."""
    global pipeline
    try:
        logger.info("Starting API v2...")
        
        # Check if this is first run (no users)
        users = user_db._load_db()
        if len(users) == 0:
            logger.warning("=" * 60)
            logger.warning("FIRST RUN DETECTED - No users in database")
            logger.warning("The first user to sign up will become ADMIN")
            logger.warning("Please create your admin account at: /login")
            logger.warning("=" * 60)
        
        pipeline = RAGPipeline()
        logger.info("API v2 ready")
    except Exception as e:
        logger.error(f"Failed to initialize: {e}")
        raise


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown."""
    logger.info("Shutting down API v2...")


# ============================================================================
# Authentication (JWT-based)
# ============================================================================

class SignupRequest(BaseModel):
    """Signup request."""
    email: str = Field(..., pattern=r'^[\w\.-]+@[\w\.-]+\.\w+$')
    password: str = Field(..., min_length=6)
    name: str = Field(..., min_length=2)

class LoginRequest(BaseModel):
    """Login request."""
    email: str
    password: str

class AuthResponse(BaseModel):
    """Authentication response."""
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Validate JWT token and get current user."""
    token = credentials.credentials
    
    try:
        payload = decode_access_token(token)
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials"
            )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    
    user = user_db.get_user(email)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    return {
        "user_id": user.user_id,
        "email": user.email,
        "name": user.name,
        "role": user.role
    }


# ============================================================================
# Health & Info
# ============================================================================

@app.get("/api/v1/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Pipeline not initialized")
    
    return HealthResponse(
        status="healthy",
        version="2.0.0",
        documents_indexed=pipeline.vector_store.get_num_documents(),
        uptime_seconds=time.time() - start_time,
        timestamp=datetime.now().isoformat()
    )


@app.get("/api/v1/info")
async def get_info():
    """Get API information."""
    return {
        "name": "RAGify API",
        "version": "2.0.0",
        "description": "Complete API for document Q&A",
        "endpoints": {
            "health": "/api/v1/health",
            "query": "/api/v1/query",
            "documents": "/api/v1/documents",
            "history": "/api/v1/history",
            "analytics": "/api/v1/analytics"
        }
    }


# ============================================================================
# Authentication Endpoints
# ============================================================================

@app.post("/api/v1/auth/signup", response_model=AuthResponse)
async def signup(request: SignupRequest):
    """Register a new user."""
    try:
        # Check if this is the first user (make them admin)
        users = user_db._load_db()
        is_first_user = len(users) == 0
        
        # Create user in database
        user = user_db.create_user(
            email=request.email,
            name=request.name,
            password=request.password,
            role="admin" if is_first_user else "user"  # First user becomes admin
        )
        
        # Create JWT token
        access_token = create_access_token(
            data={"sub": user.email},
            expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        )
        
        logger.info(f"New user registered: {request.email} (role: {user.role})")
        
        return AuthResponse(
            access_token=access_token,
            token_type="bearer",
            user={
                "user_id": user.user_id,
                "email": user.email,
                "name": user.name,
                "role": user.role
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Signup error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/auth/login", response_model=AuthResponse)
async def login(request: LoginRequest):
    """Login user with email and password."""
    # Authenticate user
    user = user_db.authenticate_user(request.email, request.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Create JWT token
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    
    logger.info(f"User logged in: {request.email}")
    
    return AuthResponse(
        access_token=access_token,
        token_type="bearer",
        user={
            "user_id": user.user_id,
            "email": user.email,
            "name": user.name,
            "role": user.role
        }
    )


@app.get("/api/v1/auth/me")
async def get_current_user_info(user: dict = Depends(get_current_user)):
    """Get current user information."""
    return user


# ============================================================================
# Query Endpoints
# ============================================================================

@app.post("/api/v1/query", response_model=QueryResponse)
async def query(
    request: QueryRequest,
    user: dict = Depends(get_current_user)
):
    """Process query with enhanced response including sources."""
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Pipeline not initialized")
    
    start_time_query = time.time()
    query_id = str(uuid.uuid4())
    
    try:
        logger.info(f"User {user['user_id']} query: {request.question[:100]}")
        
        # Get answer
        answer = pipeline.answer_question(request.question, debug=False)
        
        # Get retrieved chunks for sources
        query_embedding = pipeline.embedding_model.embed_query(request.question)
        retrieved_chunks = pipeline.vector_store.similarity_search(
            query_embedding,
            5
        )
        
        # Build sources
        sources = []
        for chunk in retrieved_chunks:
            metadata = chunk.get('metadata', {})
            sources.append(Source(
                document_name=metadata.get('source_file', 'Unknown'),
                page_number=metadata.get('page_number', 0),
                category=metadata.get('category', 'General'),
                relevance_score=1.0 - (chunk.get('score', 0) / 10),  # Normalize score
                excerpt=chunk.get('text', '')[:200] + "...",
                policy_id=metadata.get('policy_id')
            ))
        
        processing_time = time.time() - start_time_query
        
        # Calculate confidence (simple heuristic)
        avg_score = sum(s.relevance_score for s in sources) / len(sources) if sources else 0
        confidence = min(avg_score, 0.95)
        
        # Store in history
        history_item = {
            "query_id": query_id,
            "user_id": user['user_id'],
            "question": request.question,
            "answer": answer,
            "timestamp": datetime.now().isoformat(),
            "processing_time": processing_time,
            "success": True,
            "session_id": request.session_id
        }
        query_history.append(history_item)
        
        response = QueryResponse(
            query_id=query_id,
            answer=answer,
            sources=sources,
            processing_time=processing_time,
            confidence=confidence,
            timestamp=datetime.now().isoformat(),
            session_id=request.session_id
        )
        
        logger.info(f"Query {query_id} processed in {processing_time:.2f}s")
        return response
        
    except Exception as e:
        logger.error(f"Query error: {e}")
        
        # Store failed query
        query_history.append({
            "query_id": query_id,
            "user_id": user['user_id'],
            "question": request.question,
            "answer": "",
            "timestamp": datetime.now().isoformat(),
            "processing_time": time.time() - start_time_query,
            "success": False,
            "error": str(e)
        })
        
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/history", response_model=HistoryResponse)
async def get_history(
    limit: int = 50,
    offset: int = 0,
    user: dict = Depends(get_current_user)
):
    """Get query history for current user."""
    # Filter by user
    user_history = [h for h in query_history if h.get('user_id') == user['user_id']]
    
    # Sort by timestamp (newest first)
    user_history.sort(key=lambda x: x['timestamp'], reverse=True)
    
    # Paginate
    paginated = user_history[offset:offset + limit]
    
    history_items = [
        HistoryItem(
            query_id=h['query_id'],
            question=h['question'],
            answer=h.get('answer', ''),
            timestamp=h['timestamp'],
            processing_time=h['processing_time'],
            success=h['success']
        )
        for h in paginated
    ]
    
    return HistoryResponse(
        history=history_items,
        total=len(user_history)
    )


@app.get("/api/v1/history/{query_id}")
async def get_query_detail(
    query_id: str,
    user: dict = Depends(get_current_user)
):
    """Get specific query details."""
    query = next((q for q in query_history if q['query_id'] == query_id), None)
    
    if not query:
        raise HTTPException(status_code=404, detail="Query not found")
    
    if query.get('user_id') != user['user_id'] and user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    return query


# ============================================================================
# Document Management
# ============================================================================

@app.get("/api/v1/documents", response_model=DocumentList)
async def list_documents(
    page: int = 1,
    page_size: int = 20,
    category: Optional[str] = None,
    user: dict = Depends(get_current_user)
):
    """List all documents with pagination."""
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Pipeline not initialized")
    
    # Scan documents
    scanner = DocumentScanner(DATA_DIR, recursive=True)
    file_list = scanner.scan()
    
    # Filter by category if specified
    if category:
        file_list = [f for f in file_list if f.get('category') == category]
    
    # Paginate
    start = (page - 1) * page_size
    end = start + page_size
    paginated = file_list[start:end]
    
    # Convert to Document models
    documents = [
        Document(
            id=f.get('file_hash', str(uuid.uuid4())),
            filename=f['filename'],
            category=f.get('category', 'General'),
            size_mb=f.get('size_mb', 0),
            pages=None,  # TODO: Extract from PDF
            policy_id=f.get('policy_id'),
            last_modified=f.get('last_modified', ''),
            indexed_at=datetime.now().isoformat(),
            status="indexed"
        )
        for f in paginated
    ]
    
    return DocumentList(
        documents=documents,
        total=len(file_list),
        page=page,
        page_size=page_size
    )


@app.get("/api/v1/documents/{document_id}")
async def get_document(
    document_id: str,
    user: dict = Depends(get_current_user)
):
    """Get document details."""
    # TODO: Implement document lookup by ID
    raise HTTPException(status_code=501, detail="Not implemented yet")


@app.post("/api/v1/documents/upload", response_model=UploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    category: Optional[str] = None,
    user: dict = Depends(get_current_user)
):
    """Upload a new document."""
    if user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Validate file type
    allowed_extensions = {'.pdf', '.docx', '.xlsx', '.txt', '.md'}
    file_ext = Path(file.filename).suffix.lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"File type {file_ext} not supported. Allowed: {allowed_extensions}"
        )
    
    try:
        # Determine target directory
        if category:
            target_dir = DATA_DIR / category
        else:
            target_dir = DATA_DIR
        
        target_dir.mkdir(parents=True, exist_ok=True)
        
        # Save file
        file_path = target_dir / file.filename
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        document_id = str(uuid.uuid4())
        
        logger.info(f"Document uploaded: {file.filename} by {user['user_id']}")
        
        return UploadResponse(
            document_id=document_id,
            filename=file.filename,
            status="uploaded",
            message="Document uploaded successfully. Run /api/v1/reindex to index it."
        )
        
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/reindex")
async def reindex_documents(user: dict = Depends(get_current_user)):
    """Reindex all documents (admin only)."""
    if user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Pipeline not initialized")
    
    try:
        logger.info(f"Reindexing requested by {user['user_id']}")
        
        # Clear existing index
        from app.config import FAISS_INDEX_PATH
        index_file = FAISS_INDEX_PATH / "faiss.index"
        documents_file = FAISS_INDEX_PATH / "documents.pkl"
        
        if index_file.exists():
            index_file.unlink()
        if documents_file.exists():
            documents_file.unlink()
        
        # Reinitialize pipeline (will rebuild index)
        pipeline._load_and_index_documents()
        
        return {
            "status": "success",
            "message": f"Reindexed {pipeline.vector_store.get_num_documents()} chunks",
            "documents_indexed": pipeline.vector_store.get_num_documents()
        }
        
    except Exception as e:
        logger.error(f"Reindex error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/v1/documents/{document_id}")
async def delete_document(
    document_id: str,
    user: dict = Depends(get_current_user)
):
    """Delete a document."""
    if user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # TODO: Implement document deletion
    raise HTTPException(status_code=501, detail="Not implemented yet")


# ============================================================================
# Analytics
# ============================================================================

@app.get("/api/v1/analytics", response_model=Analytics)
async def get_analytics(user: dict = Depends(get_current_user)):
    """Get system analytics."""
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Pipeline not initialized")
    
    # Scan documents
    scanner = DocumentScanner(DATA_DIR, recursive=True)
    file_list = scanner.scan()
    stats = scanner.get_statistics(file_list)
    
    # Get metrics
    metrics = pipeline.get_metrics_summary()
    
    return Analytics(
        total_documents=stats.get('total_documents', 0),
        total_chunks=pipeline.vector_store.get_num_documents(),
        by_category=stats.get('by_category', {}),
        by_extension=stats.get('by_extension', {}),
        total_size_mb=stats.get('total_size_mb', 0),
        total_queries=metrics.get('total_queries', 0),
        avg_response_time=metrics.get('avg_total_time', 0),
        success_rate=metrics.get('successful_queries', 0) / max(metrics.get('total_queries', 1), 1)
    )


@app.get("/api/v1/categories", response_model=List[CategoryInfo])
async def get_categories(user: dict = Depends(get_current_user)):
    """Get list of document categories."""
    scanner = DocumentScanner(DATA_DIR, recursive=True)
    file_list = scanner.scan()
    stats = scanner.get_statistics(file_list)
    
    categories = []
    by_category = stats.get('by_category', {})
    
    for cat_name, count in by_category.items():
        # Calculate size for this category
        cat_files = [f for f in file_list if f.get('category') == cat_name]
        total_size = sum(f.get('size_mb', 0) for f in cat_files)
        
        categories.append(CategoryInfo(
            name=cat_name,
            document_count=count,
            total_size_mb=round(total_size, 2)
        ))
    
    return categories


# ============================================================================
# Feedback
# ============================================================================

feedback_store = []  # In-memory, use DB in production

class FeedbackRequest(BaseModel):
    """Feedback submission."""
    query_id: str
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None


@app.post("/api/v1/feedback")
async def submit_feedback(
    feedback: FeedbackRequest,
    user: dict = Depends(get_current_user)
):
    """Submit feedback for a query."""
    feedback_item = {
        "feedback_id": str(uuid.uuid4()),
        "query_id": feedback.query_id,
        "user_id": user['user_id'],
        "rating": feedback.rating,
        "comment": feedback.comment,
        "timestamp": datetime.now().isoformat()
    }
    
    feedback_store.append(feedback_item)
    logger.info(f"Feedback received for query {feedback.query_id}: {feedback.rating}/5")
    
    return {"status": "success", "message": "Feedback submitted"}


# ============================================================================
# Run Server
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
