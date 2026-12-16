"use client";

export function FilmGrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {/* Subtle film grain */}
      <div className="film-grain absolute inset-0 opacity-[0.035] mix-blend-overlay" />
      {/* Soft obsidian vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 55%, rgba(9, 9, 13, 0.72) 100%)",
        }}
      />
    </div>
  );
}
