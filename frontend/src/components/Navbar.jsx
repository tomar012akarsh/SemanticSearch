import { Radar, Moon, Sun } from "lucide-react";

export default function Navbar({ darkMode, onToggleDarkMode }) {
  return (
    <header className="border-b border-line/60 bg-panel/40 backdrop-blur">
      <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-signal/10 border border-signal/30 flex items-center justify-center">
            <Radar className="w-4.5 h-4.5 text-signal" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <p className="font-display font-semibold text-[15px] tracking-tight">
              AI Semantic Search
            </p>
            <p className="text-[11px] text-muted font-mono">
              vector index &middot; cosine ranking
            </p>
          </div>
        </div>

        <button
          onClick={onToggleDarkMode}
          className="w-8 h-8 rounded-md border border-line/60 flex items-center justify-center text-muted hover:text-signal hover:border-signal/40 transition-colors"
          aria-label="Toggle dark mode"
          title="Toggle dark mode"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
