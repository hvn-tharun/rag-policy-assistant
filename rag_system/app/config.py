"""Configuration for RAG system."""

import os
from pathlib import Path
from typing import Final

# Paths
PROJECT_ROOT: Final[Path] = Path(__file__).parent.parent
DATA_DIR: Final[Path] = PROJECT_ROOT / "data"
FAISS_INDEX_PATH: Final[Path] = PROJECT_ROOT / "faiss_index"
CACHE_DIR: Final[Path] = PROJECT_ROOT / "cache"
LOGS_DIR: Final[Path] = PROJECT_ROOT / "logs"
METRICS_DIR: Final[Path] = PROJECT_ROOT / "metrics"

# Embedding model
EMBEDDING_MODEL_NAME: Final[str] = "all-MiniLM-L6-v2"
EMBEDDING_DIMENSION: Final[int] = 384

# Text splitting
CHUNK_SIZE: Final[int] = 500
CHUNK_OVERLAP: Final[int] = 100

# Retrieval
TOP_K_RESULTS: Final[int] = 5

# Azure OpenAI
AZURE_OPENAI_TEMPERATURE: Final[float] = 0.0
AZURE_OPENAI_MAX_TOKENS: Final[int] = 500
AZURE_OPENAI_TIMEOUT: Final[int] = 30  # seconds
AZURE_OPENAI_MAX_RETRIES: Final[int] = 3

# Performance
ENABLE_CACHING: Final[bool] = True
BATCH_SIZE: Final[int] = 32

# Logging
LOG_LEVEL: Final[str] = os.getenv("LOG_LEVEL", "INFO")

# Prompt template
PROMPT_TEMPLATE: Final[str] = """You are a helpful HR policy assistant.
Answer the question based on the context provided below.
Use the information from the context to provide a clear and accurate answer.
If you cannot find the answer in the context, say "I don't have that information."

Context:
{context}

Question:
{question}

Answer:"""
