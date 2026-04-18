from typing import TYPE_CHECKING

import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
import logging

if TYPE_CHECKING:
    from sentence_transformers import SentenceTransformer

class SemanticVectorStore:
    """
    Local embedding generator using sentence-transformers (all-MiniLM-L6-v2 by default for speed).
    Caches vectors to disk if needed, simulating pgvector behavior.
    """
    def __init__(self, model_name: str = 'all-MiniLM-L6-v2'):
        self.model_name = model_name
        self.encoder: "SentenceTransformer | None" = None
        self._encoder_unavailable = False

    def _get_encoder(self) -> "SentenceTransformer | None":
        if self._encoder_unavailable:
            return None

        if self.encoder is None:
            logging.info(f"Loading SemanticVectorStore model: {self.model_name}")
            # Lazy-load embeddings so the API can boot within tight memory limits.
            from sentence_transformers import SentenceTransformer

            try:
                self.encoder = SentenceTransformer(self.model_name, local_files_only=True)
            except Exception as local_exc:
                logging.warning("Local semantic model cache unavailable: %s", local_exc)
                try:
                    self.encoder = SentenceTransformer(self.model_name)
                except Exception as remote_exc:
                    self._encoder_unavailable = True
                    logging.error("Semantic model load failed; continuing without encoder: %s", remote_exc)
                    return None
        return self.encoder
    
    def generate_embeddings(self, texts: list[str]) -> np.ndarray:
        """Generates dense embeddings for a list of strings."""
        if not texts:
            return np.array([])

        encoder = self._get_encoder()
        if encoder is None:
            return np.zeros((len(texts), 0), dtype=float)

        return encoder.encode(texts, show_progress_bar=False, normalize_embeddings=True)
        
    def query_similarity(self, query_text: str, document_embeddings: np.ndarray) -> np.ndarray:
        """Computes cosine similarity of a query string against the pre-computed document index."""
        if document_embeddings.size == 0:
            return np.array([])

        encoder = self._get_encoder()
        if encoder is None:
            return np.zeros(document_embeddings.shape[0], dtype=float)

        query_vec = encoder.encode([query_text], normalize_embeddings=True)
        sims = cosine_similarity(query_vec, document_embeddings)
        return sims[0]
