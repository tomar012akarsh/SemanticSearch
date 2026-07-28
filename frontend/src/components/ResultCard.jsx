import { useState } from "react";
import { Play, Copy, Check, Clock } from "lucide-react";
import SignalBars from "./SignalBars";

function highlightOverlap(summary, query) {
  if (!query) return summary;
  const words = [...new Set(query.toLowerCase().split(/\s+/).filter((w) => w.length > 3))];
  if (words.length === 0) return summary;

  const pattern = new RegExp(`(${words.join("|")})`, "gi");
  const parts = summary.split(pattern);

  return parts.map((part, i) =>
    words.includes(part.toLowerCase()) ? (
      <mark key={i} className="bg-signal/20 text-signal rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function ResultCard({ result, query, rank }) {
  const [copied, setCopied] = useState(false);
  const isTop = rank === 0;

  function copyLink() {
    if (!result.url) return;
    navigator.clipboard.writeText(result.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div
      className={`rise-in rounded-xl border bg-panel p-5 hover:border-signal/40 transition-colors ${
        isTop ? "border-gold/40" : "border-line"
      }`}
      style={{ animationDelay: `${rank * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="min-w-0">
          {isTop && (
            <span className="inline-block mb-1.5 text-[10px] font-mono uppercase tracking-wider text-gold bg-gold/10 border border-gold/30 rounded px-1.5 py-0.5">
              Best match
            </span>
          )}
          <h3 className="font-display font-semibold text-[16px] leading-snug truncate">
            {result.title}
          </h3>
        </div>
        <SignalBars score={result.score} isTop={isTop} />
      </div>

      <p className="text-[13.5px] text-muted leading-relaxed mb-4">
        {highlightOverlap(result.summary, query)}
      </p>

      <div className="flex items-center justify-between text-[13px]">
        <div className="flex items-center gap-1.5 text-muted font-mono">
          <Clock className="w-3.5 h-3.5" />
          {result.timestamp || "--:--"}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={copyLink}
            disabled={!result.url}
            className="flex items-center gap-1.5 text-muted hover:text-signal transition-colors disabled:opacity-30"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy link"}
          </button>

          {result.url && (
            <a
              href={result.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-medium text-signal hover:text-signal/80 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              Watch
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
