"""Text chunking logic."""

from typing import List, Dict, Any
from langchain_text_splitters import RecursiveCharacterTextSplitter


class TextSplitter:
    """Split documents into semantic chunks."""

    def __init__(self, chunk_size: int, chunk_overlap: int) -> None:
        """Initialize text splitter.
        
        Args:
            chunk_size: Maximum size of each chunk
            chunk_overlap: Overlap between consecutive chunks
        """
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            length_function=len,
            separators=["\n\n", "\n", " ", ""]
        )

    def split_documents(self, documents: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Split documents into chunks while preserving metadata.
        
        Args:
            documents: List of documents with text and metadata
            
        Returns:
            List of chunks with text and metadata
        """
        chunks = []
        
        for doc in documents:
            text = doc["text"]
            metadata = doc["metadata"]
            
            # Split text into chunks
            text_chunks = self.splitter.split_text(text)
            
            # Create chunk documents with metadata
            for chunk_text in text_chunks:
                chunks.append({
                    "text": chunk_text,
                    "metadata": metadata.copy()
                })
        
        return chunks
