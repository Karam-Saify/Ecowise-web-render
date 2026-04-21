"""
embedder.py — thin wrapper around sentence-transformers for the matching engine.

Reuses the lazy-loading pattern from ml/embeddings/vector_store.py but is
self-contained so the matching package has no dependency on the old ml/ tree.
"""

import logging

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

MODEL_NAME = "all-MiniLM-L6-v2"

log = logging.getLogger(__name__)


class Embedder:
    """
    Lazy-loads the sentence-transformer model on first use.
    Generates L2-normalised dense vectors and computes cosine similarity.
    """

    def __init__(self, model_name: str = MODEL_NAME):
        self._model_name = model_name
        self._model = None
        self._unavailable = False

    # ------------------------------------------------------------------
    # Internal
    # ------------------------------------------------------------------
    def _get_model(self):
        if self._unavailable:
            return None
        if self._model is None:
            log.info("Loading embedding model: %s", self._model_name)
            from sentence_transformers import SentenceTransformer
            try:
                self._model = SentenceTransformer(self._model_name, local_files_only=True)
            except Exception:
                try:
                    self._model = SentenceTransformer(self._model_name)
                except Exception as exc:
                    log.error("Embedding model unavailable: %s", exc)
                    self._unavailable = True
                    return None
        return self._model

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------
    def encode(self, texts: list[str]) -> np.ndarray:
        """
        Returns a float32 array of shape (len(texts), dim).
        Falls back to zero-vectors when the model is unavailable.
        """
        if not texts:
            return np.zeros((0, 0), dtype=np.float32)
        model = self._get_model()
        if model is None:
            return np.zeros((len(texts), 1), dtype=np.float32)
        return model.encode(texts, normalize_embeddings=True, show_progress_bar=False)

    def cosine_scores(self, query_text: str, corpus_embeddings: np.ndarray) -> np.ndarray:
        """
        Computes cosine similarity between one query string and a pre-computed
        corpus matrix.  Returns a 1-D array of shape (n_corpus,).
        """
        if corpus_embeddings.size == 0:
            return np.zeros(corpus_embeddings.shape[0], dtype=np.float32)
        model = self._get_model()
        if model is None:
            return np.zeros(corpus_embeddings.shape[0], dtype=np.float32)
        qvec = model.encode([query_text], normalize_embeddings=True)
        return cosine_similarity(qvec, corpus_embeddings)[0]
