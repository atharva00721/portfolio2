import type { ReactNode } from "react";
import { Check, X } from "lucide-react";

// The shared anatomy of every article demo: wrong and right side by side,
// one control bar under both, and a caption that states the point.
export const good = "text-sky-700 dark:text-sky-400";
export const bad = "text-pink-600 dark:text-pink-400";
export const goodBox = "border border-sky-500 bg-sky-400/10";
export const badBox = "border border-pink-500 bg-pink-500/10";
export const mono = "font-mono text-[11px] text-ink-muted";
export const card = "rounded-lg border border-neutral-200 bg-white dark:border-white/10 dark:bg-[#1a1a1a]";
export const button =
  "rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-[13px] transition-colors hover:border-ink-muted disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 dark:border-white/10 dark:bg-[#1a1a1a]";

export const stage = "rounded-xl border border-neutral-200 bg-[#f7f7f7] dark:border-white/10 dark:bg-[#101010]";
const dots =
  "bg-[radial-gradient(circle_at_1px_1px,#d4d4d4_1px,transparent_1.5px)] bg-[length:20px_20px] dark:bg-[radial-gradient(circle_at_1px_1px,#ffffff1a_1px,transparent_1.5px)]";

export function Frame({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="my-10">
      <div className="space-y-1.5 rounded-2xl border p-1.5 text-ink">{children}</div>
      <figcaption className="mx-auto mt-3 max-w-md text-balance text-center text-xs leading-relaxed text-ink-muted">
        {caption}
      </figcaption>
    </figure>
  );
}

type Side = { setting: string; body: ReactNode; note: string };

export function Compare({
  wrong,
  right,
  controls,
  caption,
}: {
  wrong: Side;
  right: Side;
  controls: ReactNode;
  caption: string;
}) {
  return (
    <Frame caption={caption}>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {[wrong, right].map((side, i) => (
          <div key={side.setting} role="group" aria-label={`${i ? "Better" : "Worse"}: ${side.setting}`} className={`${stage} flex min-w-0 flex-col overflow-hidden`}>
            <p className={`${mono} border-b bg-paper px-3 py-2.5 text-center`}>{side.setting}</p>
            <div className={`${dots} flex-1 p-3`}>{side.body}</div>
            <p className="flex min-h-16 items-center gap-2.5 border-t bg-paper px-3 py-2.5 text-xs leading-relaxed text-ink-soft">
              <span
                aria-hidden="true"
                className={`grid size-4 shrink-0 place-items-center rounded-full ${i ? "bg-sky-400 text-black" : "bg-neutral-400 text-white dark:bg-neutral-600"}`}
              >
                {i ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
              </span>
              <span>{side.note}</span>
            </p>
          </div>
        ))}
      </div>
      <div className={`${stage} px-4 py-3`}>{controls}</div>
      {/* One announcement per change, rather than one from each side. */}
      <p role="status" className="sr-only">
        {wrong.note === right.note ? wrong.note : `${wrong.setting}: ${wrong.note} ${right.setting}: ${right.note}`}
      </p>
    </Frame>
  );
}

export function Slider({
  label,
  shown,
  ...input
}: { label: string; shown: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <label className="block min-w-0 flex-1 text-[13px]">
      <span className="flex justify-between gap-2">
        {label}
        <span className="font-mono text-xs tabular-nums text-ink-muted">{shown}</span>
      </span>
      <input type="range" aria-valuetext={shown} className="mt-2 block w-full cursor-pointer accent-sky-500" {...input} />
    </label>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-sky-500" />
      {label}
    </label>
  );
}

export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
      <span>{label}</span>
      <span className={`${card} flex max-w-full flex-wrap gap-1 rounded-2xl p-1`}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className="rounded-full px-3 py-1 text-xs text-ink-muted transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-paper"
          >
            {option.label}
          </button>
        ))}
      </span>
    </div>
  );
}

/** A rule worth stating as one: words and operators in pills. */
export function Formula({ parts }: { parts: string[] }) {
  return (
    <p className={`${stage} ${dots} my-8 flex flex-wrap items-center justify-center gap-2 px-3 py-8 font-mono text-xs`}>
      {parts.map((part, i) => (
        <span key={i} className={`${card} rounded-full px-3 py-1.5`}>
          {part}
        </span>
      ))}
    </p>
  );
}
