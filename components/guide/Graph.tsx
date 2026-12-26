"use client";

// A small node map: HTML boxes placed by percentage, joined by lines, with a dot that
// travels the line currently in use. Three columns at most, so it still fits a phone.
import { motion, useReducedMotion } from "motion/react";
import type { Tone } from "./Stage";

export type Point = { id: string; x: number; y: number; title: string; sub?: string };

const BOX: Record<Tone, string> = {
  model: "border-[#a78bfa] bg-[#2a2140]",
  ok: "border-[#22d3ee] bg-[#10262d]",
  wait: "border-[#fbbf24] bg-[#2d2410]",
  stop: "border-[#fb7185] bg-[#2f161d]",
  idle: "border-white/20 bg-[#1b1a1f]",
  off: "border-dashed border-white/15 bg-[#151418] text-white/40",
};

export default function Graph({ points, edges, tone, travel, lit = [], onPick, height = 420, wide = false }: {
  points: Point[];
  edges: [string, string][];
  tone: (id: string) => Tone;
  /** The hop happening now. */
  travel?: [string, string];
  /** Hops already taken. */
  lit?: [string, string][];
  onPick?: (id: string) => void;
  height?: number;
  wide?: boolean;
}) {
  const still = useReducedMotion();
  const at = (id: string) => points.find((p) => p.id === id)!;
  const same = (a: [string, string], b: [string, string]) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
  return (
    <div className="relative w-full" style={{ height }}>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {edges.map((e) => {
          const [a, b] = [at(e[0]), at(e[1])];
          const on = travel && same(e, travel);
          const was = lit.some((l) => same(e, l));
          return <line key={e.join()} x1={a.x} y1={a.y} x2={b.x} y2={b.y} vectorEffect="non-scaling-stroke" stroke={on ? "#22d3ee" : was ? "#22d3ee66" : "#ffffff24"} strokeWidth={on ? 2 : 1.25} />;
        })}
      </svg>
      {travel && (
        <motion.span
          key={travel.join()}
          aria-hidden="true"
          className="absolute -ml-1.5 -mt-1.5 size-3 rounded-full bg-[#22d3ee] shadow-[0_0_14px_#22d3ee]"
          initial={{ left: `${at(travel[0]).x}%`, top: `${at(travel[0]).y}%` }}
          animate={{ left: `${at(travel[1]).x}%`, top: `${at(travel[1]).y}%` }}
          transition={{ duration: still ? 0 : 0.8, ease: "easeInOut" }}
        />
      )}
      {points.map((p) => {
        const Box = onPick ? "button" : "div";
        return (
          <Box
            key={p.id}
            {...(onPick && { type: "button" as const, onClick: () => onPick(p.id) })}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border px-2 py-2 text-center transition-colors duration-500 ${wide ? "w-[42%] sm:w-[34%]" : "w-[31%] sm:w-[27%]"} ${BOX[tone(p.id)]}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <span className="block text-[11px] font-medium leading-tight sm:text-sm">{p.title}</span>
            {p.sub && <span className="mt-0.5 hidden text-[11px] leading-snug text-white/55 sm:block">{p.sub}</span>}
          </Box>
        );
      })}
    </div>
  );
}
