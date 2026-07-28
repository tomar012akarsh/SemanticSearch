import { useState, useEffect } from "react";
import { AlertCircle, History } from "lucide-react";
import SearchBar from "../components/SearchBar";
import ResultCard from "../components/ResultCard";
import Loading from "../components/Loading";
import { searchVideos } from "../api";

const HISTORY_KEY = "semantic_search_history";
const MAX_HISTORY = 5;

export default function Home() {
  const [results, setResults] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [emptyWarning, setEmptyWarning] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem(HISTORY_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch {
        setHistory([]);
      }
    }
  }, []);

  function pushHistory(q) {
    setHistory((prev) => {
      const next = [q, ...prev.filter((item) => item !== q)].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });
  }

  async function handleSearch(q) {
    if (!q) {
      setEmptyWarning(true);
      setResults(null);
      return;
    }
    setEmptyWarning(false);
    setError(null);
    setLoading(true);
    setQuery(q);

    try {
      const data = await searchVideos(q, 5);
      setResults(data.results);
      pushHistory(q);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Couldn't reach the search API. Is the backend running on port 8000?"
      );
      setResults(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-14">
      <div className="text-center mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal mb-3">
          Search Microsoft AI Show videos
        </p>
        <h1 className="font-display font-semibold text-3xl sm:text-4xl tracking-tight mb-3">
          Semantic Search for AI Videos
        </h1>
        <p className="text-muted text-[15px] max-w-lg mx-auto">
          Find exact explanations instantly using AI &mdash; ask a question in
          plain English and match against a 384-dimension embedding index.
        </p>
      </div>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {emptyWarning && (
        <div className="mt-3 flex items-center gap-2 text-sm text-gold">
          <AlertCircle className="w-4 h-4" />
          Please enter a question.
        </div>
      )}

      {history.length > 0 && !results && !loading && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-muted font-mono">
            <History className="w-3.5 h-3.5" /> recent:
          </span>
          {history.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSearch(q)}
              className="text-xs font-mono px-2.5 py-1 rounded-full border border-line text-muted hover:text-signal hover:border-signal/40 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <div className="mt-10">
        {loading && <Loading />}

        {!loading && error && (
          <div className="flex items-center gap-2 text-sm text-red-400 bg-red-400/5 border border-red-400/20 rounded-lg px-4 py-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {!loading && !error && results && results.length === 0 && (
          <p className="text-center text-muted text-sm py-10">
            No relevant videos found.
          </p>
        )}

        {!loading && !error && results && results.length > 0 && (
          <div className="space-y-3">
            {results.map((r, i) => (
              <ResultCard key={i} result={r} query={query} rank={i} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
