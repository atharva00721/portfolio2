/** The assistant, given a body. Drawn standing on its own origin, about 34 wide and 46 tall. */
export function Robot({ x, y, look = 0, bob = 0, scale = 1 }: { x: number; y: number; look?: number; bob?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="-8" cy="-4" r="4" className="fill-neutral-900 dark:fill-neutral-500" />
      <circle cx="8" cy="-4" r="4" className="fill-neutral-900 dark:fill-neutral-500" />
      <g transform={`translate(0 ${bob})`}>
        <path d="M0 -40v-7" className="stroke-neutral-500" strokeWidth="2" strokeLinecap="round" />
        <circle cx="0" cy="-48" r="2.5" className="fill-sky-400" />
        <rect x="-14" y="-20" width="28" height="15" rx="5" className="fill-amber-500" />
        <rect x="-17" y="-41" width="34" height="23" rx="8" className="fill-amber-400" />
        <rect x="-12.500" y="-36" width="25" height="13" rx="6" className="fill-neutral-900" />
        <Eyes look={look} />
      </g>
    </g>
  );
}

/** Kept apart from the body, so they can go on shining in a dark room. */
export function Eyes({ look = 0 }: { look?: number }) {
  return (
    <g transform={`translate(${look * 3} 0)`} className="fill-sky-300">
      <circle cx="-4.500" cy="-29.500" r="2.200" />
      <circle cx="4.500" cy="-29.500" r="2.200" />
    </g>
  );
}

export function Paper({ x, y, tilt = 0 }: { x: number; y: number; tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <rect x="-22" y="-13" width="44" height="26" rx="2" className="fill-white stroke-neutral-400" />
      <text textAnchor="middle" y="-2" className="fill-neutral-900 text-[8px] font-medium">Mondays:</text>
      <text textAnchor="middle" y="8" className="fill-neutral-900 text-[8px]">call Acme</text>
    </g>
  );
}
