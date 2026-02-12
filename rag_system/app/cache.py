"""Caching utilities for embeddings and responses."""

import hashlib
import pickle
from pathlib import Path
from typing import Any, Optional
import numpy as np


class EmbeddingCache:
    """Cache for storing embeddings to avoid recomputation."""
    
    def __init__(self, cache_dir: Path):
        """Initialize cache.
        
        Args:
            cache_dir: Directory to store cache files
        """
        self.cache_dir = cache_dir
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.cache_file = self.cache_dir / "embeddings_cache.pkl"
        self.cache = self._load_cache()
    
    def _load_cache(self) -> dict:
        """Load cache from disk."""
        if self.cache_file.exists():
            try:
                with open(self.cache_file, 'rb') as f:
                    return pickle.load(f)
            except Exception:
                return {}
        return {}
    
    def _save_cache(self) -> None:
        """Save cache to disk."""
        try:
            with open(self.cache_file, 'wb') as f:
                pickle.dump(self.cache, f)
        except Exception as e:
            print(f"Warning: Failed to save cache: {e}")
    
    def _get_key(self, text: str) -> str:
        """Generate cache key from text."""
        return hashlib.md5(text.encode()).hexdigest()
    
    def get(self, text: str) -> Optional[np.ndarray]:
        """Get embedding from cache.
        
        Args:
            text: Input text
            
        Returns:
            Cached embedding or None
        """
        key = self._get_key(text)
        return self.cache.get(key)
    
    def set(self, text: str, embedding: np.ndarray) -> None:
        """Store embedding in cache.
        
        Args:
            text: Input text
            embedding: Embedding vector
        """
        key = self._get_key(text)
        self.cache[key] = embedding
        self._save_cache()
    
    def clear(self) -> None:
        """Clear all cache."""
        self.cache = {}
        if self.cache_file.exists():
            self.cache_file.unlink()
