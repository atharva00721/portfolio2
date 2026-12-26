/** Small vermilion sunburst used as the hero eyebrow mark. */
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i * 30 * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x1: (12 + 7.6 * cos).toFixed(2),
    y1: (12 + 7.6 * sin).toFixed(2),
    x2: (12 + 10.8 * cos).toFixed(2),
    y2: (12 + 10.8 * sin).toFixed(2),
  };
});

export default function Sunburst({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />
      {RAYS.map((ray, i) => (
        <line key={i} x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} />
      ))}
    </svg>
  );
}
