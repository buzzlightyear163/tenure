// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// TENURE: twelve hours around a dial, each tick a little longer than the last. Weight grows with time.
export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <g style={{ stroke: "var(--brand)" }} strokeWidth="3.9" strokeLinecap="round" fill="none">
        <path d="M32.00 5.12 L32.00 8.32" />
        <path d="M45.44 8.72 L43.17 12.66" />
        <path d="M55.28 18.56 L50.18 21.50" />
        <path d="M58.88 32.00 L51.65 32.00" />
        <path d="M55.28 45.44 L47.85 41.15" />
        <path d="M45.44 55.28 L40.48 46.69" />
        <path d="M32.00 58.88 L32.00 47.62" />
        <path d="M18.56 55.28 L24.86 44.36" />
        <path d="M8.72 45.44 L20.80 38.46" />
        <path d="M5.12 32.00 L20.42 32.00" />
        <path d="M8.72 18.56 L23.13 26.88" />
        <path d="M18.56 8.72 L27.55 24.30" />
      </g>
      <circle cx="32" cy="32" r="3.9" style={{ fill: "var(--brand)" }} />
    </svg>
  );
}
