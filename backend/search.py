"""
Rank the indexed records by similarity and return the best matches.
"""

import numpy as np
from typing import List, Dict, Any, Optional
import re


def _lexical_score(query: str, text: str) -> float:
    """A simple overlap score based on matching words."""
    if not query:
        return 0.0
    q_tokens = set(re.findall(r"\w+", query.lower()))
    if not q_tokens:
        return 0.0
    t_tokens = set(re.findall(r"\w+", text.lower()))
    overlap = q_tokens & t_tokens
    return len(overlap) / len(q_tokens)


def top_k_matches(
    query_vector: np.ndarray,
    matrix: np.ndarray,
    records: List[Dict[str, Any]],
    k: int = 5,
    query_text: Optional[str] = None,
    alpha: float = 0.8,
) -> List[Dict[str, Any]]:
    """
    Return the top matches for a query, with an optional lexical boost.

    Parameters:
    - query_vector: normalized embedding for the search text
    - matrix: normalized embeddings for the indexed records
    - records: the original record data
    - k: how many results to return
    - query_text: raw query text used for the lightweight keyword boost
    - alpha: how much weight to give the embedding score versus the keyword overlap
    """
    # The vectors are already normalized, so the dot product is the similarity.
    scores = matrix @ query_vector  # shape (N,)

    k = min(k, len(records))
    # Use a partial sort so we only order the best few results.
    top_idx = np.argpartition(-scores, k - 1)[:k]
    top_idx = top_idx[np.argsort(-scores[top_idx])]

    results = []
    # Add a small keyword-based boost when a raw query is available.
    for idx in top_idx:
        record = records[idx]
        emb_score = float(scores[idx])  # in [-1, 1]
        if query_text:
            text = f"{record.get('title','')} {record.get('summary','')}"
            lex = _lexical_score(query_text, text)
            # Convert the embedding score into the same range as the keyword score.
            emb_norm = (emb_score + 1.0) / 2.0
            combined = alpha * emb_norm + (1 - alpha) * lex
            display_score = round(float(combined), 4)
        else:
            display_score = round(float(emb_score), 4)

        results.append({
            "title": record["title"],
            "summary": record["summary"],
            "timestamp": record.get("timestamp"),
            "url": record.get("url"),
            "score": display_score,
        })

    # Sort the final list by the blended score.
    if query_text:
        results.sort(key=lambda r: r["score"], reverse=True)

    return results
