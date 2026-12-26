"use client";

// The panel every picture sits in: dark against the warm page, with four meanings for colour.
import { type ReactNode } from "react";

export type Tone = "model" | "ok" | "wait" | "stop" | "idle" | "off";
const DOT: Record<string, string> = { model: "bg-[#a78bfa]", ok: "bg-[#22d3ee]", wait: "bg-[#fbbf24]", stop: "bg-[#fb7185]" };
export const label = "font-mono text-[10px] uppercase tracking-[0.14em] text-white/45";

export function Stage({ title, legend, controls, note, children }: { title: string; legend?: [keyof typeof DOT, string][]; controls?: ReactNode; note: string; children: ReactNode }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-3xl bg-[#121114] text-[#edeaf2] shadow-[0_24px_60px_-30px_rgba(28,26,23,0.55)]">
        <p className="border-b border-white/10 px-5 py-4 text-sm font-medium sm:px-7">{title}</p>
        {controls && <div className="flex flex-col gap-3 border-b border-white/10 px-5 py-4 sm:px-7">{controls}</div>}
        <div className="bg-[linear-gradient(#ffffff08_1px,transparent_1px),linear-gradient(90deg,#ffffff08_1px,transparent_1px)] bg-[length:28px_28px] p-4 sm:p-8">{children}</div>
        {legend && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 px-5 py-3 sm:px-7">
            {legend.map(([tone, text]) => (
              <li key={text} className="flex items-center gap-1.5 text-[11px] text-white/60">
                <span aria-hidden="true" className={`size-2 rounded-full ${DOT[tone]}`} />
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
      <figcaption className="mx-auto mt-4 max-w-lg text-balance text-center text-xs leading-relaxed text-ink-muted">{note}</figcaption>
    </figure>
  );
}

export function Pills<T extends string>({ name, value, options, onChange }: { name: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={name} className="flex flex-wrap items-center gap-1.5">
      <span className={`${label} mr-1 w-full sm:w-28`}>{name}</span>
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className="min-h-9 rounded-full border border-white/15 px-3 text-xs text-white/70 transition-colors hover:border-white/40 aria-pressed:border-transparent aria-pressed:bg-[#edeaf2] aria-pressed:text-[#121114]">
          {text}
        </button>
      ))}
    </div>
  );
}

export const press = "min-h-10 rounded-full border border-white/20 px-4 text-xs text-white/85 transition-colors hover:border-white/50 disabled:cursor-not-allowed disabled:opacity-30";

export function Readout({ children }: { children: ReactNode }) {
  return <div className="mt-3 rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 font-mono text-[12px] leading-relaxed text-white/75 [overflow-wrap:anywhere]">{children}</div>;
}
