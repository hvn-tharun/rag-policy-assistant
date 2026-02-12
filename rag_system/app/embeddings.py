"""Local embedding generation."""

import numpy as np
import torch
from transformers import AutoTokenizer, AutoModel
from typing import List, Optional
from pathlib import Path

from app.logger import setup_logger
from app.cache import EmbeddingCache


class EmbeddingModel:
    """Generate embeddings using transformers model."""

    def __init__(self, model_name: str, cache_dir: Optional[Path] = None) -> None:
        """Initialize embedding model.
        
        Args:
            model_name: Name of the transformers model
            cache_dir: Optional cache directory
        """
        self.logger = setup_logger(__name__)
        self.device = "cpu"
        
        try:
            self.logger.info(f"Loading embedding model: {model_name}")
            self.tokenizer = AutoTokenizer.from_pretrained(f"sentence-transformers/{model_name}")
            self.model = AutoModel.from_pretrained(f"sentence-transformers/{model_name}")
            self.model.to(self.device)
            self.model.eval()
            self.logger.info("Embedding model loaded successfully")
        except Exception as e:
            self.logger.error(f"Failed to load embedding model: {e}")
            raise
        
        # Initialize cache
        self.cache = EmbeddingCache(cache_dir) if cache_dir else None

    def _mean_pooling(self, model_output, attention_mask):
        """Apply mean pooling to get sentence embeddings."""
        token_embeddings = model_output[0]
        input_mask_expanded = attention_mask.unsqueeze(-1).expand(token_embeddings.size()).float()
        return torch.sum(token_embeddings * input_mask_expanded, 1) / torch.clamp(input_mask_expanded.sum(1), min=1e-9)

    def embed_texts(self, texts: List[str]) -> np.ndarray:
        """Generate embeddings for a list of texts.
        
        Args:
            texts: List of text strings
            
        Returns:
            Numpy array of embeddings with dtype float32
        """
        if not texts:
            return np.array([]).astype(np.float32)
        
        embeddings_list = []
        
        # Process in batches to avoid memory issues
        batch_size = 32
        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i:i + batch_size]
            
            try:
                # Tokenize
                encoded_input = self.tokenizer(
                    batch_texts,
                    padding=True,
                    truncation=True,
                    max_length=512,
                    return_tensors='pt'
                )
                encoded_input = {k: v.to(self.device) for k, v in encoded_input.items()}
                
                # Generate embeddings
                with torch.no_grad():
                    model_output = self.model(**encoded_input)
                
                # Apply mean pooling
                batch_embeddings = self._mean_pooling(model_output, encoded_input['attention_mask'])
                
                # Normalize embeddings
                batch_embeddings = torch.nn.functional.normalize(batch_embeddings, p=2, dim=1)
                
                embeddings_list.append(batch_embeddings.cpu().numpy())
            except Exception as e:
                self.logger.error(f"Error generating embeddings for batch {i//batch_size}: {e}")
                raise
        
        # Concatenate all batches
        embeddings = np.vstack(embeddings_list)
        return embeddings.astype(np.float32)

    def embed_query(self, query: str) -> np.ndarray:
        """Generate embedding for a single query.
        
        Args:
            query: Query string
            
        Returns:
            Numpy array embedding with dtype float32
        """
        # Check cache first
        if self.cache:
            cached = self.cache.get(query)
            if cached is not None:
                self.logger.debug("Using cached embedding")
                return cached
        
        # Generate embedding
        embedding = self.embed_texts([query])[0]
        
        # Store in cache
        if self.cache:
            self.cache.set(query, embedding)
        
        return embedding
