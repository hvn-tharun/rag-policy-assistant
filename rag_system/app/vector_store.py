"""FAISS vector store for similarity search."""

import faiss
import numpy as np
import pickle
from pathlib import Path
from typing import List, Dict, Any, Tuple, Optional


class VectorStore:
    """FAISS-based vector store for document retrieval."""

    def __init__(self, dimension: int) -> None:
        """Initialize FAISS index.
        
        Args:
            dimension: Dimension of embedding vectors
        """
        self.dimension = dimension
        self.index = faiss.IndexFlatL2(dimension)
        self.documents: List[Dict[str, Any]] = []

    def add_documents(
        self,
        embeddings: np.ndarray,
        chunks: List[Dict[str, Any]]
    ) -> None:
        """Add documents and their embeddings to the index.
        
        Args:
            embeddings: Numpy array of embeddings (N x dimension)
            chunks: List of chunk dictionaries with text and metadata
        """
        if embeddings.shape[0] != len(chunks):
            raise ValueError("Number of embeddings must match number of chunks")
        
        # Add embeddings to FAISS index
        self.index.add(embeddings)
        
        # Store documents
        self.documents.extend(chunks)

    def similarity_search(
        self,
        query_embedding: np.ndarray,
        k: int
    ) -> List[Dict[str, Any]]:
        """Search for most similar documents.
        
        Args:
            query_embedding: Query embedding vector
            k: Number of results to return
            
        Returns:
            List of most similar documents with text, metadata, and scores
        """
        if self.index.ntotal == 0:
            return []
        
        # Ensure query embedding is 2D
        if query_embedding.ndim == 1:
            query_embedding = query_embedding.reshape(1, -1)
        
        # Search FAISS index (get more results for filtering)
        distances, indices = self.index.search(query_embedding, min(k * 2, self.index.ntotal))
        
        # Retrieve documents with scores
        results = []
        for distance, idx in zip(distances[0], indices[0]):
            if idx < len(self.documents):
                doc = self.documents[idx].copy()
                doc['score'] = float(distance)
                results.append(doc)
        
        # Sort by score (lower distance = better match)
        results.sort(key=lambda x: x['score'])
        
        # Return top k
        return results[:k]

    def get_num_documents(self) -> int:
        """Get total number of documents in the index.
        
        Returns:
            Number of documents
        """
        return self.index.ntotal

    def save(self, index_path: Path, documents_path: Path) -> None:
        """Save FAISS index and documents to disk.
        
        Args:
            index_path: Path to save FAISS index
            documents_path: Path to save documents metadata
        """
        # Create parent directories
        index_path.parent.mkdir(parents=True, exist_ok=True)
        documents_path.parent.mkdir(parents=True, exist_ok=True)
        
        # Save FAISS index
        faiss.write_index(self.index, str(index_path))
        
        # Save documents
        with open(documents_path, 'wb') as f:
            pickle.dump(self.documents, f)

    def load(self, index_path: Path, documents_path: Path) -> bool:
        """Load FAISS index and documents from disk.
        
        Args:
            index_path: Path to FAISS index file
            documents_path: Path to documents metadata file
            
        Returns:
            True if loaded successfully, False otherwise
        """
        try:
            if not index_path.exists() or not documents_path.exists():
                return False
            
            # Load FAISS index
            self.index = faiss.read_index(str(index_path))
            
            # Load documents
            with open(documents_path, 'rb') as f:
                self.documents = pickle.load(f)
            
            return True
        except Exception:
            return False
