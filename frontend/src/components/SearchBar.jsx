import { useState } from "react";
import { Search, X } from "lucide-react";

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(value.trim());
  }

  function clear() {
    setValue("");
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="group flex items-center gap-3 rounded-xl border border-line bg-panel px-5 py-4 focus-within:border-signal/60 transition-colors">
        <Search className="w-5 h-5 text-muted shrink-0" strokeWidth={2} />

        <div className="flex-1 flex items-center font-mono text-[15px]">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ask a question about the videos..."
            className="flex-1 bg-transparent outline-none placeholder:text-muted/70 text-text"
            aria-label="Search query"
          />
          {!value && <span className="caret text-signal -ml-[7px] pointer-events-none">|</span>}
        </div>

        {value && (
          <button
            type="button"
            onClick={clear}
            className="text-muted hover:text-text transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="shrink-0 rounded-lg bg-signal text-ink font-display font-semibold text-sm px-5 py-2 hover:bg-signal/90 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </div>
    </form>
  );
}
