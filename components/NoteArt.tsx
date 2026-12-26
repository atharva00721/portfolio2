// Hand-drawn covers for each article. Pure SVG; motion is triggered by hovering the card.
const line = "stroke-neutral-300 dark:stroke-white/15 fill-none";
const bar = "fill-neutral-200 dark:fill-white/10";
const panel = "fill-white stroke-neutral-200 dark:fill-[#1a1a1a] dark:stroke-white/10";
const label = "fill-ink-muted font-mono text-[11px]";
const move = "transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const fade = "transition-opacity duration-500";
const sky = "fill-sky-400";
const pink = "stroke-pink-500 fill-none";

function Guide({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className="fill-sky-400/5 stroke-sky-400" />
      {[[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([cx, cy]) => (
        <rect key={`${cx}-${cy}`} x={cx - 2.5} y={cy - 2.5} width="5" height="5" className="fill-white stroke-sky-400 dark:fill-[#101010]" />
      ))}
    </g>
  );
}

function Taxi({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="27" y="1" width="10" height="4" rx="1.5" className="fill-ink" />
      <path d="M4 24v-7c0-2 1.4-3.2 3.5-3.5L15 12l6-6.2C22 5 23 5 24 5h15c1.500 0 2.600.5 3.600 1.600L48 12.500l8.500 1.700c2 .4 3.500 1.800 3.500 4V24z" className="fill-amber-400" />
      <path d="M19.500 12.500 24 8h7v4.500zM34 8h4.800l4.700 4.500H34z" className="fill-neutral-900/80" />
      <circle cx="16" cy="25" r="5.500" className="fill-neutral-900 dark:fill-neutral-600" />
      <circle cx="48" cy="25" r="5.500" className="fill-neutral-900 dark:fill-neutral-600" />
    </g>
  );
}

const ART: Record<string, React.ReactNode> = {
  "press-once": (
    <>
      <g className={`${move} origin-[200px_85px] group-hover:scale-95`}>
        <rect x="110" y="60" width="180" height="50" rx="14" className="fill-ink" />
        <text x="200" y="90" textAnchor="middle" className="fill-paper text-[15px] font-medium">Book cab</text>
      </g>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="262" cy="98" r={12 + i * 11} className="fill-none stroke-pink-500" opacity={0.8 - i * 0.25} />
      ))}
      <path d="M40 200H360" className={line} strokeDasharray="6 6" />
      <Taxi x={284} y={168} />
      {[0, 1, 2].map((i) => (
        <g key={i} className={`${move} -translate-x-[320px] group-hover:translate-x-0`} style={{ transitionDelay: `${i * 130}ms` }}>
          <Taxi x={208 - i * 76} y={168} />
        </g>
      ))}
    </>
  ),
  "surviving-a-dropped-stream": (
    <>
      <rect x="70" y="40" width="260" height="170" rx="16" className={panel} />
      <text x="92" y="72" className={label}>AIRFLOW</text>
      <text x="308" y="72" textAnchor="end" className="fill-ink font-mono text-[11px]">70%</text>
      <rect x="92" y="96" width="216" height="6" rx="3" className={bar} />
      <rect x="92" y="96" width="151" height="6" rx="3" className={sky} />
      <circle cx="243" cy="99" r="11" className={`fill-ink ${move} origin-[243px_99px] group-hover:scale-125`} />
      <rect x="92" y="146" width="216" height="36" rx="10" className={bar} />
      <text x="200" y="168" textAnchor="middle" className={`${label} ${fade} group-hover:opacity-0`}>Apply locked</text>
      <rect x="92" y="146" width="216" height="36" rx="10" className={`${sky} ${fade} opacity-0 group-hover:opacity-100`} />
      <text x="200" y="168" textAnchor="middle" className={`fill-black font-mono text-[12px] ${fade} opacity-0 group-hover:opacity-100`}>Apply</text>
      <path d="M243 40V18" className={pink} strokeDasharray="3 3" />
      <text x="251" y="24" className="fill-pink-500 font-mono text-[11px]">touched: true</text>
    </>
  ),
  "double-booking": (
    <>
      {[70, 130, 190, 250, 310].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 45V205`} className={line} strokeDasharray="3 4" />
          <text x={x} y="34" textAnchor="middle" className={label}>{["10:00", "10:15", "10:30", "10:45", "11:00"][i]}</text>
        </g>
      ))}
      <rect x="70" y="76" width="160" height="40" rx="9" className={panel} />
      <text x="84" y="100" className={label}>Station pickup</text>
      <g className={`${move} group-hover:translate-x-[40px]`}>
        <rect x="190" y="132" width="120" height="40" rx="9" className="fill-pink-500/10 stroke-pink-500" />
        <text x="204" y="156" className="fill-pink-500 font-mono text-[11px]">Airport</text>
      </g>
      <rect x="190" y="68" width="40" height="112" className={`fill-pink-500/15 ${fade} group-hover:opacity-0`} />
    </>
  ),
  "reading-a-repository": (
    <>
      <rect x="56" y="34" width="288" height="182" rx="14" className={panel} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <text x="78" y={66 + i * 22} className={label}>{42 + i}</text>
          <rect x={102 + (i % 3) * 12} y={60 + i * 22} width={[150, 120, 180, 96, 160, 130, 80][i]} height="5" rx="2.5" className={bar} />
        </g>
      ))}
      <g className={`${move} group-hover:translate-y-[44px]`}>
        <Guide x={70} y={94} w={260} h={22} />
        <rect x="114" y="104" width="120" height="5" rx="2.5" className={sky} />
      </g>
    </>
  ),
  "the-first-command": (
    <>
      <rect x="62" y="42" width="276" height="166" rx="14" className={panel} />
      {[0, 1, 2].map((i) => <circle key={i} cx={82 + i * 14} cy="62" r="4" className={bar} />)}
      <text x="82" y="108" className="fill-ink-muted font-mono text-[12px]">access restricted.</text>
      <text x="82" y="136" className="fill-ink font-mono text-[12px]">$ help</text>
      <rect x="128" y="125" width="8" height="14" className={`${sky} motion-safe:group-hover:animate-pulse`} />
      <text x="82" y="170" className={`fill-sky-400 font-mono text-[11px] ${fade} opacity-0 group-hover:opacity-100`}>try: ls, whoami, hint</text>
    </>
  ),
  "missing-booking-response": (
    <>
      <rect x="62" y="30" width="96" height="190" rx="18" className={panel} />
      <rect x="92" y="40" width="36" height="8" rx="4" className={bar} />
      <rect x="74" y="170" width="72" height="30" rx="9" className={sky} />
      <text x="110" y="189" textAnchor="middle" className="fill-black font-mono text-[12px]">Book</text>
      <rect x="262" y="80" width="76" height="90" rx="12" className={panel} />
      <text x="300" y="129" textAnchor="middle" className={label}>saved ✓</text>
      <path d="M158 105H262" className="stroke-sky-400" />
      <path d="M262 145H222" className={pink} strokeDasharray="4 4" />
      <path d="M205 137l16 16M221 137l-16 16" className={pink} />
      <circle cx="166" cy="105" r="4" className={`${sky} ${move} group-hover:translate-x-[88px]`} />
    </>
  ),
  "background-jobs": (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} className={`${move} group-hover:-translate-y-[14px]`} style={{ transitionDelay: `${i * 90}ms` }}>
          <rect x={86 + i * 10} y={74 + i * 46} width={228 - i * 20} height="36" rx="10" className={panel} />
          <circle cx={106 + i * 10} cy={92 + i * 46} r="5" className={i === 0 ? sky : bar} />
          <text x={122 + i * 10} y={95 + i * 46} className={label}>{["save the brief", "research the lead", "email a summary"][i]}</text>
        </g>
      ))}
      <path d="M70 122H330" className={pink} strokeDasharray="3 4" />
      <text x="330" y="44" textAnchor="end" className="fill-pink-500 font-mono text-[11px]">visitor can leave</text>
    </>
  ),
  "carousel-edges": (
    <>
      <defs>
        <linearGradient id="edge" x1="0" x2="1">
          <stop offset="0" stopColor="var(--art)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--art)" />
        </linearGradient>
      </defs>
      <g className={`${move} group-hover:-translate-x-[92px]`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={60 + i * 92} y="40" width="78" height="164" rx="14" className={panel} />
            <rect x={72 + i * 92} y="58" width="40" height="6" rx="3" className={bar} />
            <rect x={72 + i * 92} y="76" width="54" height="52" rx="8" className={i === 1 ? "fill-sky-400/30" : bar} />
          </g>
        ))}
      </g>
      <rect x="290" y="30" width="110" height="190" fill="url(#edge)" />
    </>
  ),
};

/** `wide` letterboxes the same drawing onto a broader canvas, for the article hero. */
export default function NoteArt({ slug, wide = false }: { slug: string; wide?: boolean }) {
  return (
    <svg viewBox={wide ? "-80 0 560 250" : "0 0 400 250"} aria-hidden="true" className="block h-auto w-full bg-[var(--art)] [--art:#f7f7f7] dark:[--art:#101010]">
      <defs>
        <pattern id={`dots-${slug}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="fill-neutral-300 dark:fill-white/10" />
        </pattern>
      </defs>
      <rect x="-80" width="560" height="250" fill={`url(#dots-${slug})`} />
      {/* A nested svg clips the drawing to its own canvas. */}
      <svg width="400" height="250">{ART[slug]}</svg>
    </svg>
  );
}
