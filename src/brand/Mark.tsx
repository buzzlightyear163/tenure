// The logo, drawn in a 64×64 viewBox with 2–4 shapes that say the narrative.
// Colors only as style={{ fill: "var(--brand)" }} (SVG attributes can't read CSS variables).
// Keep data-mark on the <svg>: the favicon, mark-512.png and the 3D coin face are made from it.
//
// TENURE: a clock face where the hand has swept a share of the dial. Time held is the share you get.
export function Mark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg data-mark className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" style={{ fill: "var(--brand2)" }} />
      <path d="M32 32 L32 9 A23 23 0 1 1 10.39 39.87 Z" style={{ fill: "var(--accent3)" }} />
      <circle cx="32" cy="32" r="4.5" style={{ fill: "var(--brand2)" }} />
    </svg>
  );
}
