"""End-to-end RAG pipeline orchestration."""

import time
from pathlib import Path
from typing import List, Dict, Any
from datetime import datetime

from app.config import (
    DATA_DIR,
    EMBEDDING_MODEL_NAME,
    EMBEDDING_DIMENSION,
    CHUNK_SIZE,
    CHUNK_OVERLAP,
    TOP_K_RESULTS,
    AZURE_OPENAI_TEMPERATURE,
    AZURE_OPENAI_MAX_TOKENS,
    AZURE_OPENAI_TIMEOUT,
    AZURE_OPENAI_MAX_RETRIES,
    PROMPT_TEMPLATE,
    CACHE_DIR,
    LOGS_DIR,
    METRICS_DIR,
    ENABLE_CACHING
)
from app.pdf_loader import PDFLoader
from app.splitter import TextSplitter
from app.embeddings import EmbeddingModel
from app.vector_store import VectorStore
from app.azure_llm import AzureLLM
from app.logger import setup_logger
from app.validators import QueryValidator
from app.metrics import MetricsCollector, QueryMetrics
from app.document_loader import DocumentScanner


class RAGPipeline:
    """Complete RAG pipeline for question answering."""

    def __init__(self) -> None:
        """Initialize RAG pipeline components."""
        # Setup logging
        self.logger = setup_logger(
            __name__,
            log_file=LOGS_DIR / f"rag_pipeline_{datetime.now().strftime('%Y%m%d')}.log"
        )
        
        self.logger.info("Initializing RAG pipeline...")
        
        try:
            # Initialize components
            self.pdf_loader = PDFLoader(DATA_DIR)
            self.text_splitter = TextSplitter(CHUNK_SIZE, CHUNK_OVERLAP)
            
            cache_dir = CACHE_DIR if ENABLE_CACHING else None
            self.embedding_model = EmbeddingModel(EMBEDDING_MODEL_NAME, cache_dir)
            
            self.vector_store = VectorStore(EMBEDDING_DIMENSION)
            self.llm = AzureLLM(
                AZURE_OPENAI_TEMPERATURE,
                AZURE_OPENAI_MAX_TOKENS,
                AZURE_OPENAI_TIMEOUT,
                AZURE_OPENAI_MAX_RETRIES
            )
            
            # Initialize metrics
            self.metrics = MetricsCollector(METRICS_DIR / "queries.jsonl")
            
            # Load and index documents
            self._load_and_index_documents()
            
            self.logger.info(f"Pipeline ready. Indexed {self.vector_store.get_num_documents()} chunks.")
            
        except Exception as e:
            self.logger.error(f"Failed to initialize pipeline: {e}")
            raise

    def _load_and_index_documents(self) -> None:
        """Load PDFs, chunk text, generate embeddings, and build index."""
        from app.config import FAISS_INDEX_PATH
        
        # Define paths for saved index
        index_file = FAISS_INDEX_PATH / "faiss.index"
        documents_file = FAISS_INDEX_PATH / "documents.pkl"
        
        # Try to load existing index
        if self.vector_store.load(index_file, documents_file):
            self.logger.info(f"Loaded existing index with {self.vector_store.get_num_documents()} chunks")
            return
        
        self.logger.info("No existing index found. Building new index...")
        
        try:
            # Scan directory for all documents
            self.logger.info("Scanning directory for documents...")
            scanner = DocumentScanner(DATA_DIR, recursive=True)
            file_list = scanner.scan()
            
            # Show statistics
            stats = scanner.get_statistics(file_list)
            self.logger.info(f"Document statistics: {stats}")
            
            # Load PDFs with enhanced metadata
            self.logger.info("Loading PDF files...")
            documents = self.pdf_loader.load_pdfs(file_list)
            self.logger.info(f"Loaded {len(documents)} pages from {stats.get('total_documents', 0)} PDFs")
            
            # Split into chunks
            self.logger.info("Splitting text into chunks...")
            chunks = self.text_splitter.split_documents(documents)
            self.logger.info(f"Created {len(chunks)} chunks")
            
            # Generate embeddings
            self.logger.info("Generating embeddings...")
            texts = [chunk["text"] for chunk in chunks]
            embeddings = self.embedding_model.embed_texts(texts)
            
            # Add to vector store
            self.logger.info("Building FAISS index...")
            self.vector_store.add_documents(embeddings, chunks)
            
            # Save index for future use
            self.logger.info("Saving index to disk...")
            self.vector_store.save(index_file, documents_file)
            self.logger.info("Index saved successfully")
            
        except Exception as e:
            self.logger.error(f"Error loading and indexing documents: {e}")
            raise

    def answer_question(self, query: str, debug: bool = False) -> str:
        """Answer a question using RAG.
        
        Args:
            query: User question
            debug: If True, print retrieved context
            
        Returns:
            Generated answer
        """
        start_time = time.time()
        
        try:
            # Validate query
            is_valid, error_msg = QueryValidator.validate(query)
            if not is_valid:
                self.logger.warning(f"Invalid query: {error_msg}")
                return f"Invalid query: {error_msg}"
            
            # Sanitize query
            query = QueryValidator.sanitize(query)
            self.logger.info(f"Processing query: {query[:100]}...")
            
            # Embed query
            retrieval_start = time.time()
            query_embedding = self.embedding_model.embed_query(query)
            
            # Retrieve relevant chunks
            retrieved_chunks = self.vector_store.similarity_search(
                query_embedding,
                TOP_K_RESULTS
            )
            retrieval_time = time.time() - retrieval_start
            
            if debug:
                print("\n--- Retrieved Context ---")
                for i, chunk in enumerate(retrieved_chunks, 1):
                    print(f"\nChunk {i} (Score: {chunk.get('score', 'N/A'):.4f}):")
                    print(f"Source: {chunk['metadata']['source_file']}, "
                          f"Page: {chunk['metadata']['page_number']}")
                    print(f"Text: {chunk['text'][:300]}...")
                print("\n--- End Context ---\n")
            
            # Build context from retrieved chunks
            context = "\n\n".join([chunk["text"] for chunk in retrieved_chunks])
            
            # Create prompt
            prompt = PROMPT_TEMPLATE.format(
                context=context,
                question=query
            )
            
            # Generate answer
            generation_start = time.time()
            answer = self.llm.generate(prompt)
            generation_time = time.time() - generation_start
            
            total_time = time.time() - start_time
            
            # Record metrics
            metrics = QueryMetrics(
                query=query,
                timestamp=datetime.now().isoformat(),
                retrieval_time=retrieval_time,
                generation_time=generation_time,
                total_time=total_time,
                num_chunks_retrieved=len(retrieved_chunks),
                answer_length=len(answer),
                success=True
            )
            self.metrics.record_query(metrics)
            
            self.logger.info(f"Query processed successfully in {total_time:.2f}s")
            return answer
            
        except Exception as e:
            total_time = time.time() - start_time
            self.logger.error(f"Error processing query: {e}")
            
            # Record failed metrics
            metrics = QueryMetrics(
                query=query,
                timestamp=datetime.now().isoformat(),
                retrieval_time=0,
                generation_time=0,
                total_time=total_time,
                num_chunks_retrieved=0,
                answer_length=0,
                success=False,
                error=str(e)
            )
            self.metrics.record_query(metrics)
            
            return f"Error processing your question: {str(e)}"
    
    def get_metrics_summary(self) -> Dict:
        """Get performance metrics summary.
        
        Returns:
            Dictionary with metrics summary
        """
        return self.metrics.get_summary()
