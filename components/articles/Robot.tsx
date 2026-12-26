export type Look = { x: number; y: number };
type Mood = "calm" | "happy" | "wow" | "sad";

const AHEAD: Look = { x: 0, y: 0 };
const limb = "fill-none stroke-amber-500";

/**
 * The assistant, given a body. Stands on its own origin, about 48 wide and 70 tall.
 */
export function Robot({
  x,
  y,
  scale = 1,
  look = AHEAD,
  mood = "calm",
  arms = "down",
}: {
  x: number;
  y: number;
  scale?: number;
  look?: Look;
  mood?: Mood;
  arms?: "down" | "up";
}) {
  const hand = arms === "up" ? { x: 23, y: -33 } : { x: 18, y: -11 };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="0" rx="19" ry="2.5" className="fill-black/15 dark:fill-black/40" />
      <ellipse cx="-7" cy="-3" rx="6" ry="3.500" className="fill-amber-600" />
      <ellipse cx="7" cy="-3" rx="6" ry="3.500" className="fill-amber-600" />
        <g key={arms} className={arms === "up" || mood === "happy" ? "robot-hop" : "robot-breathe"}>
          <rect x="-14" y="-27" width="28" height="22" rx="10" className="fill-amber-400" />
          <path d="M0 -10.500c-3.500 -2.400 -4.600 -4 -4.600 -5.600a2.400 2.400 0 0 1 4.600 -1a2.400 2.400 0 0 1 4.600 1c0 1.600 -1.100 3.200 -4.600 5.600z" className="fill-amber-100" />
          <g className={limb} strokeWidth="5" strokeLinecap="round">
            <path d={`M-13 -20Q-19 -19 ${-hand.x} ${hand.y}`} />
            <path d={`M13 -20Q19 -19 ${hand.x} ${hand.y}`} />
          </g>

          <g transform={mood === "sad" ? "rotate(-6 0 -26)" : undefined}>
            <path d={mood === "sad" ? "M0 -58Q0 -64 7 -64" : "M0 -58Q1 -64 3 -67"} className="fill-none stroke-amber-600" strokeWidth="2" strokeLinecap="round" />
            <circle cx={mood === "sad" ? 8 : 3} cy={mood === "sad" ? -63 : -68} r="3.200" className="fill-pink-400" />
            <rect x="-27" y="-47" width="7" height="12" rx="3.500" className="fill-amber-500" />
            <rect x="20" y="-47" width="7" height="12" rx="3.500" className="fill-amber-500" />
            <rect x="-24" y="-59" width="48" height="35" rx="16" className="fill-amber-300" />
            <path d="M-14 -55.500Q-6 -57.500 3 -57" className="fill-none stroke-white/70" strokeWidth="2.200" strokeLinecap="round" />
            <rect x="-19" y="-53" width="38" height="24" rx="11.500" className="fill-neutral-900" />
            <Eyes look={look} mood={mood} />
            <ellipse cx="-13" cy="-35" rx="3" ry="1.900" className="fill-pink-400/80" />
            <ellipse cx="13" cy="-35" rx="3" ry="1.900" className="fill-pink-400/80" />
          </g>
        </g>
    </g>
  );
}

function Eyes({ look = AHEAD, mood = "calm" }: { look?: Look; mood?: Mood }) {
  const line = "fill-none stroke-sky-200";
  return (
    <g transform={`translate(${look.x * 3.5} ${look.y * 2.5})`}>
      {mood === "happy" ? (
        <path d="M-10.500 -40q3.500 -5 7 0M3.500 -40q3.500 -5 7 0" className={line} strokeWidth="2.400" strokeLinecap="round" />
      ) : (
        <g className="robot-blink">
          {[-7, 7].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="-42" rx={mood === "wow" ? 4 : 3.200} ry={mood === "wow" ? 4.800 : 4} className="fill-sky-200" />
              <circle cx={x + 1.100} cy="-43.500" r="1.200" className="fill-white" />
            </g>
          ))}
        </g>
      )}
      {mood === "wow" ? (
        <circle cx="0" cy="-35.500" r="1.700" className="fill-sky-200" />
      ) : (
        <path d={mood === "sad" ? "M-2.500 -34.500q2.500 -2.400 5 0" : "M-2.500 -36.500q2.500 2.400 5 0"} className={line} strokeWidth="1.600" strokeLinecap="round" />
      )}
    </g>
  );
}
