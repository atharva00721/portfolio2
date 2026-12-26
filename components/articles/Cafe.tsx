"use client";

import { useEffect, useState } from "react";
import { Choice, Compare, Frame, bad, button, card, good, mono, stage } from "./Demo";
import { BREW, PATIENCE, ROUND, open, serve, step, type Cafe, type Mode } from "./cafeRules";

const shirts = ["fill-sky-400", "fill-amber-400", "fill-pink-400", "fill-emerald-400", "fill-violet-400"];

function Person({ id, mood = 0, number }: { id: number; mood?: number; number?: boolean }) {
  return (
    <svg viewBox="0 0 24 44" aria-hidden="true" className="h-12 w-7 shrink-0 motion-safe:animate-[walk-in_400ms_ease-out_both]">
      <path d="M4 42V24a8 8 0 0 1 16 0v18z" className={shirts[id % shirts.length]} />
      <circle cx="12" cy="9" r="7" className="fill-neutral-300 dark:fill-neutral-500" />
      {/* The mouth turns down as patience runs out. */}
      <path d={`M9 ${11.5 + mood}q3 ${2 - mood * 4} 6 0`} className="fill-none stroke-neutral-900" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="9.500" cy="8" r="0.900" className="fill-neutral-900" />
      <circle cx="14.500" cy="8" r="0.900" className="fill-neutral-900" />
      {number && <rect x="8" y="26" width="8" height="8" rx="1.500" className="fill-white stroke-neutral-900/40" />}
    </svg>
  );
}

const people = (n: number) => (n === 1 ? "1 person" : n === 0 ? "nobody" : `${n} people`);

export function CafeGame() {
  const [mode, setMode] = useState<Mode>("wait");
  const [cafe, setCafe] = useState<Cafe>(open);
  const [on, setOn] = useState(false);
  const [first, setFirst] = useState<Cafe | null>(null);
  const over = cafe.t >= ROUND;

  useEffect(() => {
    if (!on || over) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setCafe((s) => step(s, dt));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on, over]);

  const begin = (next: Mode) => {
    if (next === "number") setFirst(cafe);
    else setFirst(null);
    setMode(next);
    setCafe(open);
    setOn(true);
  };

  const waiting = mode === "number" ? cafe.served - cafe.made : 0;
  const stuck = cafe.busy > 0 && mode === "wait";

  const score = (name: string, s: Cafe) => (
    <div className={`${card} px-3 py-3`}>
      <p className={mono}>{name}</p>
      <dl className="mt-2 space-y-1 text-[13px]">
        {(
          [
            ["Walked out", s.left, s.left ? bad : good],
            ["Heard “got it”", s.served, ""],
            ["Coffees made", s.made, ""],
          ] as const
        ).map(([k, v, tone]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-ink-soft">{k}</dt>
            <dd className={`font-mono tabular-nums ${tone}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <Frame caption={first && over ? "Same machine, same customers, same fifteen seconds." : `People give up after ${PATIENCE} seconds in line. A coffee takes ${BREW}.`}>
      <div className={`${stage} overflow-hidden`}>
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2.5 dark:border-white/10">
          <p className={mono}>{mode === "wait" ? "round 1: make it while they wait" : "round 2: hand out numbers"}</p>
          <p className={`${mono} tabular-nums`}>{Math.max(0, Math.ceil(ROUND - cafe.t))}s</p>
        </div>

        <div className="flex h-28 items-end gap-1 overflow-hidden px-4">
          <div className="mr-2 flex h-20 w-20 shrink-0 flex-col justify-end">
            <div className="mx-auto mb-1 h-10 w-12 rounded-t-md border border-b-0 border-ink-muted p-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-neutral-300 dark:bg-white/10">
                <div className="h-full bg-amber-500" style={{ width: cafe.brewing ? `${100 - (100 * cafe.brewing) / BREW}%` : 0 }} />
              </div>
            </div>
            <div className="h-6 rounded-t-md bg-ink text-center font-mono text-[10px] leading-6 text-paper">till</div>
          </div>
          {cafe.line.map((c) => (
            <Person key={c.id} id={c.id} mood={c.waited / PATIENCE} />
          ))}
        </div>
        <div className="h-px bg-ink-muted" />
        <div className="flex h-9 items-center px-4 text-xs text-ink-muted">
          {mode === "number" && waiting > 0 && <span>Sitting down with a number: {waiting}</span>}
          {mode === "wait" && cafe.left > 0 && <span className={bad}>Walked out: {cafe.left}</span>}
        </div>

        <div className="border-t border-neutral-200 p-4 dark:border-white/10">
          <div role="status">
            {over && (
              <div className="mb-4 text-center">
                <p className="text-balance text-2xl font-semibold tracking-tight">
                  {cafe.left === 0 ? "Nobody walked out." : `${cafe.left === 1 ? "One person" : people(cafe.left)} walked out.`}
                </p>
                <p className="mt-1.5 text-pretty text-sm text-ink-muted">
                  {!first
                    ? cafe.served === 0
                      ? "You didn’t serve anyone. Bold strategy."
                      : "You couldn’t have gone much faster. The till was stuck behind the machine."
                    : cafe.made <= first.made
                      ? "And you didn’t make a single extra coffee."
                      : `With ${cafe.made - first.made} more ${cafe.made - first.made === 1 ? "coffee" : "coffees"} than last time, from the same machine.`}
                </p>
              </div>
            )}
          </div>
          {over && first && (
            <div className="mb-4 grid grid-cols-2 gap-1.5">
              {score("round 1", first)}
              {score("round 2", cafe)}
            </div>
          )}
          {!on || over ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => begin(over && !first ? "number" : "wait")}
                className={over && first ? button : "h-12 w-full max-w-xs rounded-xl bg-ink text-[15px] font-medium text-paper"}
              >
                {!on ? "Open the café" : first ? "Open again" : "Try it with numbers"}
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              {/* Not disabled while busy: it would drop keyboard focus in the middle of the game. */}
              <button
                type="button"
                aria-disabled={cafe.busy > 0 || !cafe.line.length}
                onClick={() => setCafe((s) => serve(s, mode))}
                className="h-12 w-full max-w-xs touch-manipulation select-none rounded-xl bg-ink text-[15px] font-medium text-paper transition-transform active:scale-[0.96] aria-disabled:opacity-40 motion-reduce:transition-none"
              >
                {stuck ? "Making it…" : mode === "wait" ? "Make a coffee" : "Give them a number"}
              </button>
            </div>
          )}
        </div>
      </div>
    </Frame>
  );
}

type Fate = "arrives" | "lost" | "twice";

export function SlipDemo() {
  const [fate, setFate] = useState<Fate>("lost");
  const side = (book: boolean) => {
    const cups = book || fate === "arrives" ? 1 : fate === "lost" ? 0 : 2;
    const rows = [
      ["customer", "has number 12"],
      ...(book ? [["the book", "12, one flat white"]] : []),
      ["slip", fate === "arrives" ? "in the kitchen" : fate === "lost" ? "under the fridge" : "in the kitchen, twice"],
      ...(book ? [["kitchen", fate === "lost" ? "checks the book" : fate === "twice" ? "12 already crossed off" : "crosses off 12"]] : []),
    ];
    return (
      <div className="flex h-full flex-col justify-between gap-3">
        <dl className={`${card} divide-y px-3 text-xs`}>
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 py-2">
              <dt className="text-ink-muted">{k}</dt>
              <dd className={`text-right ${k === "slip" && fate !== "arrives" ? bad : ""}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex h-12 items-center justify-center gap-2">
          {Array.from({ length: cups }, (_, i) => (
            <svg key={i} viewBox="0 0 34 28" aria-hidden="true" className="h-9 w-11">
              <path d="M3 5h22v11a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" className={i ? "fill-pink-500/20 stroke-pink-500" : "fill-white stroke-ink dark:fill-neutral-800"} strokeWidth="1.500" />
              <path d="M25 8h2a4 4 0 0 1 0 8h-2" className={`fill-none ${i ? "stroke-pink-500" : "stroke-ink"}`} strokeWidth="1.500" />
              <path d="M5 8h18" className="stroke-amber-700" strokeWidth="3" />
            </svg>
          ))}
          {!cups && <span className={`text-xs ${bad}`}>no coffee is coming</span>}
        </div>
      </div>
    );
  };
  return (
    <Compare
      caption="Number 12 ordered a flat white. One would be ideal."
      wrong={{
        setting: "number, then a slip",
        body: side(false),
        note: fate === "arrives" ? "Works. It usually does." : fate === "lost" ? "Still smiling. Still waiting." : "Two coffees, one very awake customer.",
      }}
      right={{
        setting: "book, number, then a slip",
        body: side(true),
        note: fate === "lost" ? "A bit late, but it’s coming." : fate === "twice" ? "The second slip changes nothing." : "Works, and there’s a record.",
      }}
      controls={
        <Choice
          label="The slip"
          value={fate}
          onChange={setFate}
          options={[
            { value: "arrives", label: "Arrives" },
            { value: "lost", label: "Gets lost" },
            { value: "twice", label: "Twice" },
          ]}
        />
      }
    />
  );
}
