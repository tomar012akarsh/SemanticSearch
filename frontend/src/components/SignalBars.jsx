// A simple signal-like visual for the similarity score.
const BAR_COUNT = 24;

function barHeights(score) {
  const heights = [];
  for (let i = 0; i < BAR_COUNT; i++) {
    // Keep the bar heights consistent for the same score.
    const wave = Math.sin(i * 0.9 + score * 10) * 0.5 + 0.5;
    const envelope = 0.35 + wave * 0.65;
    heights.push(envelope);
  }
  return heights;
}

export default function SignalBars({ score, isTop }) {
  const pct = Math.max(0, Math.min(1, score));
  const filledBars = Math.round(pct * BAR_COUNT);
  const heights = barHeights(pct);

  return (
    <div className="flex items-end gap-3">
      <div className="flex items-end gap-[2px] h-8">
        {heights.map((h, i) => (
          <div
            key={i}
            className="w-[3px] rounded-full transition-colors"
            style={{
              height: `${h * 100}%`,
              backgroundColor:
                i < filledBars
                  ? isTop
                    ? "var(--color-gold)"
                    : "var(--color-signal)"
                  : "var(--color-line)",
            }}
          />
        ))}
      </div>
      <span
        className={`font-mono text-sm font-medium ${
          isTop ? "text-gold" : "text-signal"
        }`}
      >
        {Math.round(pct * 100)}%
      </span>
    </div>
  );
}
