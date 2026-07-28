# Semantic Search for AI Videos

A full-stack semantic search app: type a natural-language question, and get
back the most relevant videos from a precomputed sentence-embedding index,
ranked by cosine similarity.

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Python + FastAPI
- **ML:** sentence-transformers (`all-MiniLM-L6-v2`), NumPy, scikit-learn
- **Storage:** a single JSON file loaded into RAM at startup (no database)

## How it works

```
User types a question
        │
        ▼
React frontend  ──POST /search──▶  FastAPI backend
                                        │
                                        ▼
                           Encode query → 384-d vector
                                        │
                                        ▼
                     Dot product vs. every pre-normalized
                       embedding in memory (= cosine sim)
                                        │
                                        ▼
                              Sort, take top 5
                                        │
                                        ▼
                              JSON results ──▶ React cards
```

## ⚠️ About the included data

This repo ships with `backend/embedding_index_3m.json`, a **10-record demo
file with randomly generated vectors** — it's there so the whole stack runs
end-to-end out of the box and you can see the UI working immediately. The
similarity scores it returns are **not meaningful** (the vectors aren't real
embeddings of the titles/summaries).

To use your real dataset:

1. Put your raw video data in `backend/raw_videos.json` as a list of
   `{"title", "summary", "timestamp", "url"}` objects.
2. Run `python generate_embeddings.py` (see commands below). This uses the
   real `all-MiniLM-L6-v2` model to encode every record and writes a proper
   `embedding_index_3m.json`.
3. Restart the backend.

## Project structure

```
SemanticSearch/
├── backend/
│   ├── app.py                    FastAPI app + endpoints
│   ├── search.py                 Cosine similarity ranking
│   ├── embedding.py               Query embedding (sentence-transformers)
│   ├── loader.py                  Loads + normalizes the JSON index at startup
│   ├── models.py                  Pydantic request/response schemas
│   ├── generate_embeddings.py     Run locally to build your own index
│   ├── requirements.txt
│   └── embedding_index_3m.json    Demo data (replace with real data)
├── frontend/
│   ├── src/
│   │   ├── components/            SearchBar, ResultCard, SignalBars, Navbar, Footer, Loading
│   │   ├── pages/Home.jsx
│   │   ├── api.js                 Axios client
│   │   └── App.jsx
│   └── package.json
└── README.md
```

## Setup & run

### Requirements
- Python 3.10 (recommended; 3.14 may cause dependency issues in this setup)
- Node.js 18+
- ~2 GB free disk space (sentence-transformers pulls in PyTorch)

### 1. Backend (macOS)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn app:app --reload --host 127.0.0.1 --port 8000
```

If you close the terminal later, activate the environment again from the project root with:

```bash
source backend/venv/bin/activate
```

The API is now at `http://localhost:8000`. Interactive Swagger docs at
`http://localhost:8000/docs`.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (Vite may use `5174` if `5173` is already in use).

### 3. (Optional) Build your real dataset

```bash
cd backend
# create raw_videos.json with your title/summary/timestamp/url records first
python generate_embeddings.py
```

## API

**GET /** — health check
```json
{ "status": "ok", "total_documents": 10, "model_name": "all-MiniLM-L6-v2" }
```

**POST /search**
```json
// request
{ "query": "What is Jupyter Notebook?", "top_k": 5 }

// response
{
  "query": "What is Jupyter Notebook?",
  "count": 5,
  "results": [
    { "title": "...", "summary": "...", "score": 0.82, "timestamp": "12:05", "url": "..." }
  ]
}
```

## Where to deploy / run this

See the "Which platform should you use" section shared alongside this
project for a full comparison. Short version: for local development and
demoing to an evaluator, just run both servers on your own laptop. For a
persistent public deployment, Render or Railway (backend) + Vercel or
Netlify (frontend) is the simplest free/cheap combination.

## Notes on production hardening (not required for a class project, good to mention in evaluation)
- Restrict CORS `allow_origins` in `app.py` to your real frontend URL instead of `*`.
- Add request rate limiting if this is public-facing.
- The in-memory index is rebuilt from JSON on every restart — fine up to a
  few hundred thousand rows; beyond that consider a real vector database
  (e.g. FAISS, Qdrant, pgvector).