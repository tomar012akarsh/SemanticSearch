import axios from "axios";

// In local development this points at the FastAPI backend. In production, set VITE_API_URL to the deployed API URL.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const client = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

export async function searchVideos(query, topK = 5) {
  const { data } = await client.post("/search", { query, top_k: topK });
  return data;
}

export async function checkHealth() {
  const { data } = await client.get("/");
  return data;
}
