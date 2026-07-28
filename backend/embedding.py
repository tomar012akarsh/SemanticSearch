"""
Thin wrapper around the sentence-transformers model.
Loading the model is the slow part (a few seconds), so we do it once as a
module-level singleton and reuse it for every query.
"""

import numpy as np
from sentence_transformers import SentenceTransformer

MODEL_NAME = "all-MiniLM-L6-v2"

_model = None


def get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)
    return _model


def embed_query(text: str) -> np.ndarray:
    """
    Encodes a single query string into a normalized 384-d float32 vector.
    Normalizing here means we can take a plain dot product against the
    pre-normalized index matrix at search time (equivalent to cosine similarity).
    """
    model = get_model()
    vector = model.encode(text, convert_to_numpy=True, normalize_embeddings=True)
    return vector.astype(np.float32)
