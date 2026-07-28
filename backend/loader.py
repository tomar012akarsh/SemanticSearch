"""
Load the embedding index once at startup, validate it, and normalize the vectors
so searches can use a simple dot product.
"""

import json
import os
import numpy as np
from typing import List, Dict, Any, Tuple

REQUIRED_KEYS = {"title", "summary", "embedding"}


class IndexLoadError(Exception):
    pass


def load_index(json_path: str) -> Tuple[List[Dict[str, Any]], np.ndarray]:
    """
    Return the records and a normalized NumPy matrix ready for similarity search.
    """
    if not os.path.exists(json_path):
        raise IndexLoadError(f"Embedding index not found at '{json_path}'.")

    with open(json_path, "r", encoding="utf-8") as f:
        try:
            raw = json.load(f)
        except json.JSONDecodeError as e:
            raise IndexLoadError(f"Embedding index is not valid JSON: {e}")

    if not isinstance(raw, list) or len(raw) == 0:
        raise IndexLoadError("Embedding index must be a non-empty JSON array.")

    records = []
    vectors = []
    expected_dim = None

    for i, item in enumerate(raw):
        if not REQUIRED_KEYS.issubset(item.keys()):
            missing = REQUIRED_KEYS - item.keys()
            raise IndexLoadError(f"Record {i} is missing required keys: {missing}")

        emb = item["embedding"]
        if not isinstance(emb, list) or len(emb) == 0:
            raise IndexLoadError(f"Record {i} has an invalid embedding.")

        if expected_dim is None:
            expected_dim = len(emb)
        elif len(emb) != expected_dim:
            raise IndexLoadError(
                f"Record {i} embedding has dimension {len(emb)}, "
                f"expected {expected_dim} (dimensions must match across the index)."
            )

        vectors.append(emb)
        records.append({
            "title": item.get("title", ""),
            "summary": item.get("summary", ""),
            "timestamp": item.get("timestamp"),
            "url": item.get("url"),
        })

    matrix = np.array(vectors, dtype=np.float32)

    # Normalize once during startup so queries can stay lightweight.
    norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    norms[norms == 0] = 1e-8  # guard against divide-by-zero on a zero vector
    matrix = matrix / norms

    return records, matrix
