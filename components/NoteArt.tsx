// Hand-drawn covers for each article. Pure SVG; motion is triggered by hovering the card.
const line = "stroke-neutral-300 dark:stroke-white/15 fill-none";
const bar = "fill-neutral-200 dark:fill-white/10";
const panel = "fill-white stroke-neutral-200 dark:fill-[#1a1a1a] dark:stroke-white/10";
const label = "fill-ink-muted font-mono text-[11px]";
const move = "transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const fade = "transition-opacity duration-500";
const sky = "fill-sky-400";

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
      <circle cx="262" cy="98" r="12" className="fill-none stroke-sky-400" />
      <path d="M40 200H360" className={line} strokeDasharray="6 6" />
      <g className={`${move} -translate-x-[130px] group-hover:translate-x-0`}>
        <Taxi x={168} y={168} />
      </g>
    </>
  ),
  "can-i-interrupt": (
    <>
      <rect x="60" y="50" width="280" height="150" rx="16" className={panel} />
      <path d="M60 94H340" className={line} />
      <text x="80" y="78" className="fill-ink-muted text-[13px]">To: Sam</text>
      <text x="80" y="128" className="fill-ink text-[16px]">Running late becau</text>
      <path d="M226 114v18" className="stroke-sky-500" strokeWidth="2" />
      <g className={`${move} -translate-y-[24px] group-hover:translate-y-0`}>
        <rect x="70" y="58" width="260" height="36" rx="11" className="fill-white stroke-neutral-300 dark:fill-[#262626] dark:stroke-white/20" />
        <text x="86" y="81" className="fill-ink text-[13px]">It’s started raining.</text>
      </g>
    </>
  ),
  "you-just-approved-that": (
    <>
      <rect x="92" y="38" width="216" height="140" rx="16" className={panel} />
      <rect x="80" y="52" width="240" height="152" rx="16" className={panel} />
      <text x="100" y="92" className="fill-ink text-[17px] font-semibold">Post it in #general?</text>
      <text x="100" y="118" className={`fill-ink-muted text-[13px] transition-colors duration-500 group-hover:fill-pink-500`}>212 people</text>
      <rect x="100" y="142" width="92" height="40" rx="11" className={line} />
      <text x="146" y="167" textAnchor="middle" className="fill-ink text-[14px]">No</text>
      <g className={`${move} origin-[254px_162px] group-hover:scale-95`}>
        <rect x="208" y="142" width="92" height="40" rx="11" className="fill-ink" />
        <text x="254" y="167" textAnchor="middle" className="fill-paper text-[14px] font-medium">Yes</text>
      </g>
    </>
  ),
  "you-started-this": (
    <g className={`${move} group-hover:translate-y-[34px]`}>
      {[-22, 12, 46, 80, 114, 148, 182, 216].map((y, i) => (
        <g key={y}>
          <rect x="70" y={y} width="260" height="28" rx="8" className={panel} />
          <text x="86" y={y + 19} className="fill-ink text-[12px] font-semibold">{i % 2 ? "You" : "Dana"}</text>
          <text x="128" y={y + 19} className="fill-ink-muted text-[12px]">{i % 2 ? "I’m away till Monday." : "I’m away too!"}</text>
        </g>
      ))}
    </g>
  ),
  "who-told-you-that": (
    <>
      <rect x="40" y="52" width="140" height="44" rx="18" className="fill-ink" />
      <text x="110" y="79" textAnchor="middle" className="fill-paper text-[13px]">between us…</text>
      <path d="M40 124H360" className={line} strokeDasharray="4 6" />
      <text x="40" y="150" className={label}># team · 12 people</text>
      <g className={`${move} -translate-y-[10px] group-hover:translate-y-0`}>
        <rect x="150" y="164" width="210" height="44" rx="18" className="fill-white stroke-pink-500 dark:fill-[#1a1a1a]" />
        <text x="255" y="191" textAnchor="middle" className="fill-pink-500 text-[13px]">“between us…”</text>
      </g>
    </>
  ),
  "it-said-done": (
    <>
      <text x="80" y="86" className="fill-ink text-[44px] font-semibold tracking-[-0.03em]">Done.</text>
      {[122, 152, 182, 212].map((y) => (
        <path key={y} d={`M82 ${y}H318`} className={line} />
      ))}
      <g className={`${fade} opacity-0 group-hover:opacity-100`}>
        <circle cx="90" cy="137" r="5.500" className="fill-none stroke-ink-muted" />
        <text x="106" y="142" className="fill-ink-muted text-[14px]">not here, sorry</text>
      </g>
    </>
  ),
  "little-car": (
    <>
      {[0, 1, 2].map((col) => [0, 1].map((row) => (
        <rect key={`${col}-${row}`} x={20 + col * 126} y={26 + row * 104} width="106" height="84" rx="10" className={panel} />
      )))}
      <path d="M10 224H136V120H262V14" className="fill-none stroke-ink-muted" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
      <path d="M73 224L262 78" className="fill-none stroke-pink-500" strokeWidth="2" />
      <circle cx="73" cy="224" r="6" className={sky} />
      <circle cx="262" cy="78" r="6" className={sky} />
      <g className={`${move} group-hover:translate-x-[62px] group-hover:-translate-y-[48px]`}>
        <Taxi x={118} y={146} />
      </g>
    </>
  ),
  "the-box-said-no": (
    <>
      {["Check the signs.", "Open the gate.", "Descend the stairs.", "Enter the hall."].map((text, i) => (
        <text key={text} x="112" y={54 + i * 22} className="fill-ink-muted font-mono text-[12px]">
          <tspan className="fill-ink transition-colors duration-500 group-hover:fill-sky-500">{text[0]}</tspan>{text.slice(1)}
        </text>
      ))}
      <rect x="82" y="146" width="236" height="46" rx="12" className="fill-white stroke-pink-500 dark:fill-[#1a1a1a]" />
      <text x="102" y="174" className="fill-ink font-mono text-[14px]">code</text>
      <text x="82" y="216" className="fill-pink-500 font-mono text-[12px]">Invalid.</text>
    </>
  ),
  "you-are-the-chatbot": (
    <>
      <rect x="50" y="38" width="190" height="42" rx="18" className={bar} />
      <text x="70" y="64" className="fill-ink text-[13px]">Are you open on Sunday?</text>
      <g className={`${move} origin-[200px_122px] group-hover:rotate-3`}>
        <rect x="118" y="98" width="164" height="50" rx="8" className={panel} strokeDasharray="4 4" />
        <text x="200" y="129" textAnchor="middle" className="fill-ink font-serif text-[18px] italic">Saturday: 10 to 4.</text>
      </g>
      <rect x="210" y="166" width="140" height="42" rx="18" className="fill-ink" />
      <text x="280" y="192" textAnchor="middle" className="fill-paper text-[13px]">Yes, 10 till 4!</text>
      <text x="350" y="228" textAnchor="end" className={`fill-pink-500 font-mono text-[11px] ${fade} opacity-0 group-hover:opacity-100`}>made up</text>
    </>
  ),
  "take-a-number": (
    <>
      <path d="M30 196H370" className={line} />
      <rect x="44" y="140" width="76" height="56" rx="8" className="fill-ink" />
      <rect x="62" y="108" width="40" height="32" rx="6" className={panel} />
      {["fill-sky-400", "fill-amber-400", "fill-pink-400", "fill-emerald-400"].map((shirt, i) => (
        <g key={shirt}>
          <path d={`M${150 + i * 54} 196v-32a15 15 0 0 1 30 0v32z`} className={shirt} />
          <circle cx={165 + i * 54} cy="132" r="13" className="fill-neutral-300 dark:fill-neutral-500" />
          <g className={`${fade} opacity-0 group-hover:opacity-100`} style={{ transitionDelay: `${i * 90}ms` }}>
            <rect x={154 + i * 54} y="164" width="22" height="18" rx="3" className="fill-white" />
            <text x={165 + i * 54} y="177" textAnchor="middle" className="fill-black font-mono text-[11px]">{12 + i}</text>
          </g>
        </g>
      ))}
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
