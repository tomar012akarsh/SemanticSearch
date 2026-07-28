export default function Loading() {
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-muted">
      <div className="flex items-end gap-1 h-6">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="w-1 rounded-full bg-signal animate-pulse"
            style={{
              height: "100%",
              animationDelay: `${i * 0.12}s`,
              animationDuration: "0.9s",
            }}
          />
        ))}
      </div>
      <p className="font-mono text-sm">Searching the index…</p>
    </div>
  );
}
