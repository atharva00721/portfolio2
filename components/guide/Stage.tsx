"use client";

// The article diagrams' shared parts, drawn like every other article's: a framed stage,
// sky for right, pink for wrong, amber for waiting.
import { type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Frame, badBox, button, card, goodBox, mono, stage } from "@/components/articles/Demo";

export type Tone = "model" | "ok" | "wait" | "stop" | "idle" | "off";
const TONES: Record<Tone, string> = {
  model: "rounded-lg border border-ink bg-paper",
  ok: `rounded-lg ${goodBox}`,
  wait: "rounded-lg border border-amber-500 bg-amber-400/10",
  stop: `rounded-lg ${badBox}`,
  idle: card,
  off: "rounded-lg border border-dashed border-neutral-300 text-ink-muted dark:border-white/15",
};
export const DOT: Record<string, string> = { model: "bg-ink", ok: "bg-sky-400", wait: "bg-amber-400", stop: "bg-pink-500" };
export const label = mono;

export function Stage({ title, legend, controls, note, children }: { title: string; legend?: [keyof typeof DOT, string][]; controls?: ReactNode; note: string; children: ReactNode }) {
  return (
    <Frame caption={note}>
      <div className={`${stage} overflow-hidden`}>
        <p className={`${mono} border-b bg-paper px-3 py-2.5 text-center`}>{title}</p>
        <div className="p-3 sm:p-4">{children}</div>
        {legend && (
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 border-t bg-paper px-3 py-2.5">
            {legend.map(([tone, text]) => (
              <li key={text} className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                <span aria-hidden="true" className={`size-2 rounded-full ${DOT[tone]}`} />
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
      {controls && <div className={`${stage} space-y-3 px-4 py-3`}>{controls}</div>}
    </Frame>
  );
}

export function Pills<T extends string>({ name, value, options, onChange }: { name: string; value: T; options: readonly (readonly [T, string])[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={name} className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
      <span>{name}</span>
      <span className={`${card} flex max-w-full flex-wrap gap-1 rounded-2xl p-1`}>
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            aria-pressed={v === value}
            onClick={() => onChange(v)}
            className="rounded-full px-3 py-1 text-xs text-ink-muted transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper"
          >
            {text}
          </button>
        ))}
      </span>
    </div>
  );
}

export const press = button;

export function Node({ tone = "idle", title, children, onClick, pressed }: { tone?: Tone; title: ReactNode; children?: ReactNode; onClick?: () => void; pressed?: boolean }) {
  const body = (
    <>
      <span className="block text-[13px] font-semibold leading-snug">{title}</span>
      {children && <span className="mt-0.5 block text-[12px] leading-snug text-ink-soft [overflow-wrap:anywhere]">{children}</span>}
    </>
  );
  const cls = `block w-full min-w-0 px-3 py-2.5 text-left text-ink transition-colors duration-300 ${TONES[tone]}`;
  return onClick ? (
    <button type="button" onClick={onClick} aria-pressed={pressed} className={`${cls} ${pressed ? "ring-1 ring-ink" : "hover:border-ink-muted"}`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

/** A short line between two stages. A dot travels down it while data is moving. */
export function Wire({ live }: { live?: boolean }) {
  const still = useReducedMotion();
  return (
    <div aria-hidden="true" className="relative mx-auto h-6 w-px bg-neutral-300 dark:bg-white/15">
      {live && (
        <motion.span
          className="absolute -left-[3px] top-0 size-[7px] rounded-full bg-sky-400"
          animate={still ? { y: 9 } : { y: [0, 18] }}
          transition={still ? { duration: 0 } : { duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
      )}
    </div>
  );
}

export function Readout({ children }: { children: ReactNode }) {
  return (
    <div role="status" className={`${card} mt-3 px-3 py-2.5 font-mono text-[12px] leading-relaxed text-ink-soft [overflow-wrap:anywhere]`}>
      {children}
    </div>
  );
}
