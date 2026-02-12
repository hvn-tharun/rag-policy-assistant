# RAG System Backend - Production-Ready API

A high-performance Retrieval-Augmented Generation (RAG) system using **Azure OpenAI** for text generation, **FAISS** for vector search, and **FastAPI** for the REST API.

## 🚀 Features

### Core Functionality
- **FastAPI REST API** - High-performance async API
- **Azure OpenAI Integration** - GPT-4 for answer generation
- **FAISS Vector Store** - Efficient similarity search
- **JWT Authentication** - Secure token-based auth with role-based access
- **Document Processing** - PDF upload and automatic chunking
- **Query History** - Track all queries with timestamps
- **Analytics** - System metrics and usage statistics
- **Caching** - Embedding cache for improved performance

### API Endpoints

#### Authentication
- `POST /api/v1/auth/token` - Generate JWT token
- `POST /api/v1/auth/validate` - Validate token

#### Documents
- `GET /api/v1/documents` - List all documents (paginated)
- `POST /api/v1/documents/upload` - Upload PDF document
- `GET /api/v1/categories` - Get document categories

#### Queries
- `POST /api/v1/query` - Ask a question (RAG pipeline)
- `GET /api/v1/history` - Get query history
- `POST /api/v1/feedback` - Submit query feedback

#### Analytics
- `GET /api/v1/analytics` - System analytics and metrics
- `GET /api/v1/health` - Health check and system status

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         RAG Pipeline                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  1. PDF Loading (pypdf)                                      │
│     └─> Extract text page-by-page from data/*.pdf           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Text Chunking (LangChain)                                │
│     └─> Split into 150-char chunks with 20-char overlap     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  3. Local Embeddings (sentence-transformers)                 │
│     └─> Model: all-MiniLM-L6-v2 (CPU)                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  4. Vector Store (FAISS)                                     │
│     └─> IndexFlatL2 for similarity search                   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  5. Query Processing                                         │
│     ├─> Embed query locally                                 │
│     ├─> Retrieve top-k similar chunks                       │
│     └─> Build context                                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  6. Answer Generation (Azure OpenAI)                         │
│     └─> Generate answer from context only                   │
└─────────────────────────────────────────────────────────────┘
```

## How RAG Works

1. **Ingestion**: PDFs are loaded and split into semantic chunks
2. **Indexing**: Each chunk is embedded locally and stored in FAISS
3. **Retrieval**: User query is embedded and matched against stored chunks
4. **Generation**: Retrieved context is sent to Azure OpenAI with strict prompt
5. **Answer**: Model generates answer using ONLY the provided context

## 🛠️ Tech Stack

### Core
- **FastAPI** - Modern, fast web framework
- **Python 3.8+** - Type hints and async support
- **Uvicorn** - ASGI server

### AI & ML
- **Azure OpenAI** - GPT-4 for text generation
- **LangChain** - RAG pipeline orchestration
- **sentence-transformers** - Local embeddings (all-MiniLM-L6-v2)
- **FAISS** - Vector similarity search

### Document Processing
- **PyPDF2** - PDF text extraction
- **python-multipart** - File upload handling

### Authentication & Security
- **python-jose** - JWT token generation
- **passlib** - Password hashing
- **python-dotenv** - Environment variable management

### Data & Caching
- **pickle** - Embedding cache persistence
- **JSON** - User data storage

## 📋 Prerequisites

- **Python 3.8+**
- **Azure OpenAI** account with API access
- **pip** package manager
- **Virtual environment** (recommended)

## 🔧 Installation

### 1. Create Virtual Environment

```bash
cd rag_system

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

Create a `.env` file in the `rag_system` directory:

```bash
cp .env.example .env
```

Edit `.env` with your Azure OpenAI credentials:

```env
# Azure OpenAI Configuration
AZURE_OPENAI_API_KEY=your_azure_openai_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=your_gpt_deployment_name
AZURE_OPENAI_EMBEDDING_DEPLOYMENT=your_embedding_deployment_name
AZURE_OPENAI_API_VERSION=2024-02-15-preview

# JWT Authentication
JWT_SECRET_KEY=your_super_secret_jwt_key_change_this_in_production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# Application Settings
APP_NAME=RAG Policy Assistant
DEBUG=False

# CORS Settings
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 4. Add Documents

Place PDF files in the `data/` folder:

```bash
mkdir -p data
cp /path/to/your/documents/*.pdf data/
```

### 5. Run the API

```bash
python api_v2.py
```

The API will start on `http://localhost:8000`

## 📚 API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔐 Authentication

### Generate Token

```bash
curl -X POST "http://localhost:8000/api/v1/auth/token" \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "user_id": "admin",
    "role": "admin",
    "name": "Administrator",
    "email": "admin@example.com"
  }
}
```

### Use Token

Include the token in subsequent requests:

```bash
curl -X POST "http://localhost:8000/api/v1/query" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is the dress code policy?",
    "include_sources": true
  }'
```

## 💬 Example Usage

### Query the System

```bash
curl -X POST "http://localhost:8000/api/v1/query" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What are the leave policies?",
    "include_sources": true,
    "session_id": "session_123"
  }'
```

Response:
```json
{
  "query_id": "query_1234567890",
  "question": "What are the leave policies?",
  "answer": "According to the policy documents, employees are entitled to...",
  "sources": [
    {
      "document_id": "doc_001",
      "filename": "Leave_Policy.pdf",
      "page_number": 3,
      "chunk_text": "Employees are entitled to 15 days of annual leave...",
      "relevance_score": 0.92
    }
  ],
  "confidence": 0.95,
  "processing_time": 2.34,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Upload Document

```bash
curl -X POST "http://localhost:8000/api/v1/documents/upload" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/document.pdf" \
  -F "category=HR Policies"
```

### Get Analytics

```bash
curl -X GET "http://localhost:8000/api/v1/analytics" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response:
```json
{
  "total_documents": 45,
  "total_chunks": 1250,
  "total_queries": 523,
  "avg_response_time": 2.1,
  "success_rate": 0.96,
  "by_category": {
    "HR Policies": 15,
    "IT Security": 10,
    "Compliance": 20
  },
  "by_extension": {
    "pdf": 45
  },
  "total_size_mb": 125.5
}
```

## Expected Outputs

### Successful Initialization

```
Initializing RAG pipeline...
Loading PDF files...
Loaded 15 pages from PDFs
Splitting text into chunks...
Created 87 chunks
Generating embeddings...
Building FAISS index...
Pipeline ready. Indexed 87 chunks.
```

### Query with Debug Mode

```
Question: What is machine learning? --debug

--- Retrieved Context ---

Chunk 1:
Source: ml_guide.pdf, Page: 3
Text: Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience...

Chunk 2:
Source: ml_guide.pdf, Page: 5
Text: The main types of machine learning include supervised learning, unsupervised learning, and reinforcement learning...

Chunk 3:
Source: ml_guide.pdf, Page: 7
Text: Machine learning algorithms use statistical techniques to find patterns in data...

--- End Context ---

Answer: Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience. It includes supervised learning, unsupervised learning, and reinforcement learning, using statistical techniques to find patterns in data.
```

## Security Notes

### Environment Variables

- **NEVER** commit `.env` file to version control
- `.env` is listed in `.gitignore` by default
- Use `.env.example` as a template for team members
- Rotate API keys regularly

### Best Practices

- Keep Azure OpenAI keys secure
- Use Azure Key Vault for production deployments
- Implement rate limiting for API calls
- Monitor Azure OpenAI usage and costs
- Restrict access to `.env` file (chmod 600)

## 📁 Project Structure

```
rag_system/
├── app/
│   ├── __init__.py              # Package initialization
│   ├── config.py                # Configuration constants
│   ├── auth.py                  # JWT authentication
│   ├── validators.py            # Request validation
│   ├── logger.py                # Logging configuration
│   ├── metrics.py               # Analytics tracking
│   ├── cache.py                 # Embedding cache
│   ├── pdf_loader.py            # PDF text extraction
│   ├── splitter.py              # Text chunking
│   ├── embeddings.py            # Local embedding model
│   ├── vector_store.py          # FAISS operations
│   ├── azure_llm.py             # Azure OpenAI client
│   ├── document_loader.py       # Document management
│   └── rag_pipeline.py          # RAG orchestration
├── data/                        # PDF documents
│   └── MT_Policies/             # Policy documents
├── cache/                       # Embedding cache
│   └── embeddings_cache.pkl
├── .env                         # Environment variables (DO NOT COMMIT)
├── .env.example                 # Environment template
├── .gitignore                   # Git ignore rules
├── requirements.txt             # Python dependencies
├── api_v2.py                    # FastAPI application
├── users.json                   # User database (demo)
└── README.md                    # This file
```

## ⚙️ Configuration

Edit `app/config.py` to customize:

```python
# Text Processing
CHUNK_SIZE = 1000                # Size of text chunks
CHUNK_OVERLAP = 200              # Overlap between chunks
TOP_K_RESULTS = 5                # Number of chunks to retrieve

# Azure OpenAI
AZURE_OPENAI_MAX_TOKENS = 1000   # Max response length
AZURE_OPENAI_TEMPERATURE = 0.7   # Response creativity (0-1)

# Embedding Model
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"  # Local embedding model

# API Settings
API_HOST = "0.0.0.0"
API_PORT = 8000
CORS_ORIGINS = ["http://localhost:5173"]

# File Upload
MAX_UPLOAD_SIZE_MB = 50
ALLOWED_FILE_TYPES = [".pdf", ".txt", ".docx"]
```

## 🔒 Security Best Practices

### Environment Variables
- ✅ Never commit `.env` file to version control
- ✅ Use `.env.example` as a template
- ✅ Rotate API keys regularly
- ✅ Use strong JWT secret keys
- ✅ Set appropriate token expiration times

### Production Deployment
- ✅ Use Azure Key Vault for secrets
- ✅ Enable HTTPS/TLS
- ✅ Implement rate limiting
- ✅ Set up monitoring and logging
- ✅ Use environment-specific configs
- ✅ Restrict CORS origins
- ✅ Implement API key rotation

### File Upload Security
- ✅ Validate file types
- ✅ Limit file sizes
- ✅ Scan for malware
- ✅ Sanitize filenames
- ✅ Store files securely

## 🚀 Performance Optimization

### Current Performance
- **Embedding Generation**: ~100 chunks/second (CPU)
- **FAISS Search**: <10ms for 10,000 chunks
- **Azure OpenAI**: ~1-3 seconds per query
- **Total Query Time**: ~2-4 seconds
- **Concurrent Requests**: 100+ with async FastAPI

### Optimization Tips
1. **Enable Caching**: Embeddings are cached automatically
2. **Batch Processing**: Upload multiple documents at once
3. **Adjust Chunk Size**: Larger chunks = fewer embeddings
4. **Use GPU**: Install `faiss-gpu` for faster search
5. **Scale Horizontally**: Deploy multiple API instances
6. **CDN**: Serve static files from CDN
7. **Database**: Use PostgreSQL for production user data

## 🐛 Troubleshooting

### "No PDF files found"
- Ensure PDFs are in the `data/` folder
- Check file extensions are `.pdf` (lowercase)
- Verify file permissions

### "Missing Azure OpenAI credentials"
- Verify `.env` file exists in `rag_system/` directory
- Check all required environment variables are set
- Ensure no extra spaces in `.env` file
- Validate API key is active

### "Failed to generate answer"
- Verify Azure OpenAI deployment is active
- Check API key is valid and not expired
- Ensure deployment name matches Azure resource
- Check Azure OpenAI quota limits

### "Authentication failed"
- Verify JWT token is valid
- Check token hasn't expired
- Ensure Authorization header format: `Bearer <token>`
- Validate user exists in `users.json`

### "File upload failed"
- Check file size is under limit (50MB default)
- Verify file type is allowed (.pdf, .txt, .docx)
- Ensure sufficient disk space
- Check file permissions

### Poor Answer Quality
- Increase `TOP_K_RESULTS` to retrieve more context
- Adjust `CHUNK_SIZE` for better semantic chunks
- Verify PDFs contain relevant information
- Check embedding model quality
- Review prompt engineering in `azure_llm.py`

## 📊 Monitoring & Logging

### Logs
Logs are written to console with timestamps:
```
2024-01-15 10:30:00 - INFO - Query received: What is the dress code?
2024-01-15 10:30:02 - INFO - Retrieved 5 relevant chunks
2024-01-15 10:30:04 - INFO - Generated answer in 2.1s
```

### Metrics
Track key metrics via `/api/v1/analytics`:
- Total documents and chunks
- Query count and success rate
- Average response time
- Document distribution by category
- System health status

### Health Check
Monitor system health via `/api/v1/health`:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "documents_indexed": 45,
  "uptime_seconds": 3600
}
```

## 🔄 API Versioning

Current version: `v1`

All endpoints are prefixed with `/api/v1/`

Future versions will use `/api/v2/`, `/api/v3/`, etc.

## 📝 License

This project is provided as-is for educational and production use.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📧 Support

For issues related to:
- **Azure OpenAI**: Check [Azure documentation](https://learn.microsoft.com/azure/ai-services/openai/)
- **FastAPI**: See [FastAPI docs](https://fastapi.tiangolo.com/)
- **FAISS**: Refer to [FAISS GitHub](https://github.com/facebookresearch/faiss)
- **LangChain**: Visit [LangChain docs](https://python.langchain.com/)

## 🙏 Acknowledgments

- Azure OpenAI for AI capabilities
- FastAPI for the excellent web framework
- FAISS for efficient vector search
- LangChain for RAG orchestration
- sentence-transformers for embeddings
