"""
Run this ONCE, locally, to build embedding_index_3m.json from your own raw data.

It expects a file called raw_videos.json sitting next to this script, shaped like:

[
  {
    "title": "What is Jupyter Notebook?",
    "summary": "Jupyter Notebook is an open-source web application that lets you ...",
    "timestamp": "12:05",
    "url": "https://youtube.com/watch?v=..."
  },
  ...
]

It will encode the "title + summary" of every record with all-MiniLM-L6-v2 and
write out embedding_index_3m.json in the exact shape app.py expects.

Usage:
    python generate_embeddings.py
"""

import json
import os
from sentence_transformers import SentenceTransformer

RAW_PATH = os.path.join(os.path.dirname(__file__), "raw_videos.json")
OUT_PATH = os.path.join(os.path.dirname(__file__), "embedding_index_3m.json")
MODEL_NAME = "all-MiniLM-L6-v2"


def main():
    if not os.path.exists(RAW_PATH):
        raise FileNotFoundError(
            f"Could not find {RAW_PATH}. Create raw_videos.json with your "
            f"title/summary/timestamp/url records first (see the docstring above)."
        )

    with open(RAW_PATH, "r", encoding="utf-8") as f:
        raw_videos = json.load(f)

    print(f"Loading model '{MODEL_NAME}' ...")
    model = SentenceTransformer(MODEL_NAME)

    texts = [f"{v['title']}. {v['summary']}" for v in raw_videos]

    print(f"Encoding {len(texts)} documents ...")
    embeddings = model.encode(
        texts,
        batch_size=64,
        show_progress_bar=True,
        convert_to_numpy=True,
    )

    output = []
    for video, vector in zip(raw_videos, embeddings):
        output.append({
            "title": video["title"],
            "summary": video["summary"],
            "timestamp": video.get("timestamp"),
            "url": video.get("url"),
            "embedding": vector.tolist(),
        })

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f)

    print(f"Wrote {len(output)} records to {OUT_PATH}")


if __name__ == "__main__":
    main()
