"""
FastAPI app for serving semantic video search requests.

Run it with:
    uvicorn app:app --reload

Swagger docs are available at /docs when the server is running.
"""

import os
import time
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import SearchRequest, SearchResponse, HealthResponse
from loader import load_index, IndexLoadError
from embedding import embed_query, MODEL_NAME
from search import top_k_matches

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("semantic-search")

JSON_PATH = os.path.join(os.path.dirname(__file__), "embedding_index_3m.json")

app = FastAPI(
    title="Semantic Search API",
    description="Cosine-similarity search over a precomputed sentence-embedding index.",
    version="1.0.0",
)

# Let the local frontend talk to the API from the browser during development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your real frontend origin in production
    allow_methods=["*"],
    allow_headers=["*"],
)

# Keep the loaded index in memory so each request can reuse it.
STATE = {"records": None, "matrix": None, "loaded_at": None}


@app.on_event("startup")
def startup_event():
    start = time.time()
    try:
        records, matrix = load_index(JSON_PATH)
    except IndexLoadError as e:
        logger.error(f"Failed to load embedding index: {e}")
        # Fail fast if the index cannot be loaded.
        raise RuntimeError(str(e))

    STATE["records"] = records
    STATE["matrix"] = matrix
    STATE["loaded_at"] = time.time()

    # Warm up the model once so the first real search feels faster.
    embed_query("warmup")

    logger.info(
        f"Loaded {len(records)} documents in {time.time() - start:.2f}s"
    )


@app.get("/", response_model=HealthResponse)
def health_check():
    records = STATE["records"]
    return HealthResponse(
        status="ok" if records is not None else "not_loaded",
        total_documents=len(records) if records is not None else 0,
        model_name=MODEL_NAME,
    )


@app.post("/search", response_model=SearchResponse)
def search(request: SearchRequest):
    query = request.query.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Query must not be empty.")

    if STATE["records"] is None or STATE["matrix"] is None:
        raise HTTPException(status_code=503, detail="Index is not loaded yet.")

    try:
        query_vector = embed_query(query)
    except Exception as e:
        logger.exception("Embedding failed")
        raise HTTPException(status_code=500, detail=f"Failed to embed query: {e}")

    results = top_k_matches(
        query_vector=query_vector,
        matrix=STATE["matrix"],
        records=STATE["records"],
        k=request.top_k,
        query_text=query,
    )

    return SearchResponse(query=query, count=len(results), results=results)
