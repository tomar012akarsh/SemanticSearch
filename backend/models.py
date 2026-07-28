"""
Pydantic models used across the API.
Keeping these in their own module keeps app.py thin and makes the
request/response contracts easy to reuse in tests or other scripts.
"""

from pydantic import BaseModel, Field
from typing import List, Optional


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, description="Natural language search query")
    top_k: int = Field(5, ge=1, le=20, description="How many results to return")


class SearchResult(BaseModel):
    title: str
    summary: str
    score: float
    timestamp: Optional[str] = None
    url: Optional[str] = None


class SearchResponse(BaseModel):
    query: str
    count: int
    results: List[SearchResult]


class HealthResponse(BaseModel):
    status: str
    total_documents: int
    model_name: str
