"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Compare, Frame, Toggle, bad, button, card, good, mono } from "./Demo";

const WAIT = 5000;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// The last demo remembers the reader's worst run on the first one.
let firstRun = 0;
const listeners = new Set<() => void>();
const remember = (n: number) => {
  firstRun = Math.max(firstRun, n);
  listeners.forEach((listener) => listener());
};
const useFirstRun = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => firstRun,
    () => 0,
  );

const stage =
  "rounded-xl border border-neutral-200 bg-[#f7f7f7] dark:border-white/10 dark:bg-[#101010]";
const bigButton =
  "h-12 w-full max-w-xs touch-manipulation select-none rounded-xl bg-ink text-[15px] font-medium text-paper";
// Sinks at once, then springs back a little past its size.
const pressable =
  "transition-transform duration-300 ease-[cubic-bezier(0.34,1.8,0.64,1)] active:scale-[0.96] active:duration-75 active:ease-out motion-reduce:transition-none motion-reduce:active:scale-100";
// Holding Enter should not count as dozens of presses.
const noRepeat = (e: React.KeyboardEvent) => {
  if (e.repeat) e.preventDefault();
};

function Cab({ delay = 0 }: { delay?: number }) {
  return (
    <svg
      viewBox="0 0 64 32"
      aria-hidden="true"
      style={{ animationDelay: `${delay}ms` }}
      className="h-7 w-14 motion-safe:animate-[cab-in_700ms_cubic-bezier(0.22,1,0.36,1)_both]"
    >
      <rect x="27" y="1" width="10" height="4" rx="1.5" className="fill-ink" />
      <path d="M4 24v-7c0-2 1.4-3.200 3.500-3.500L15 12l6-6.200C22 5 23 5 24 5h15c1.500 0 2.600.5 3.600 1.600L48 12.500l8.500 1.700c2 .4 3.500 1.800 3.500 4V24z" className="fill-amber-400" />
      <path d="M19.500 12.500 24 8h7v4.500zM34 8h4.800l4.700 4.500H34z" className="fill-neutral-900/80" />
      <path d="M4 18.500h56" className="stroke-neutral-900/70" strokeWidth="2" strokeDasharray="3 3" />
      {[16, 48].map((x) => (
        <g key={x}>
          <circle cx={x} cy="25" r="5.500" className="fill-neutral-900 dark:fill-neutral-600" />
          <circle cx={x} cy="25" r="2" className="fill-neutral-300" />
        </g>
      ))}
    </svg>
  );
}

function Cabs({ count, max = 14 }: { count: number; max?: number }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3">
      {Array.from({ length: Math.min(count, max) }, (_, i) => (
        <Cab key={i} delay={i * 110} />
      ))}
      {count > max && <span className={mono}>+{count - max}</span>}
    </div>
  );
}

function Trip({ children }: { children: ReactNode }) {
  return (
    <div className={`${stage} grid min-h-72 place-items-center px-4 py-8`}>
      <div className="flex w-full flex-col items-center text-center">{children}</div>
    </div>
  );
}

function Route() {
  return (
    <p className="mb-7 flex items-center gap-3 text-sm text-ink-soft">
      Station
      <span aria-hidden="true" className="w-14 border-t border-dashed border-ink-muted" />
      <span className="sr-only">to</span>
      Home
    </p>
  );
}

function usePresses() {
  const [presses, setPresses] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const start = useRef(0);
  const started = presses.length > 0;

  useEffect(() => {
    if (!started) return;
    const id = setTimeout(() => setDone(true), WAIT);
    return () => clearTimeout(id);
  }, [started]);

  return {
    presses,
    done,
    press: () => {
      const now = performance.now();
      if (!started) start.current = now;
      const at = started ? now - start.current : 0;
      setPresses((all) => [...all, at]);
    },
    reset: () => {
      setPresses([]);
      setDone(false);
    },
  };
}

function verdict(n: number) {
  if (n === 1) return "You pressed it once and waited in silence. Remarkable. The next person won’t.";
  if (n === 2) return "One for you, and one for your doubts.";
  if (n <= 5) return "You now have a small parade.";
  if (n <= 10) return "That’s enough for a wedding.";
  return "The city has no cabs left. They’re all outside your house.";
}

export function PressOnce() {
  const { presses, done, press, reset } = usePresses();
  const n = presses.length;

  useEffect(() => {
    if (done) remember(n);
  }, [done, n]);

  return (
    <Frame caption={done ? "No cabs were harmed. Or ordered." : "Your ride home."}>
      <Trip>
        <div role="status" className="contents">
          {done && (
            <>
              <Cabs count={n} />
              <p className="mt-7 text-2xl font-semibold tracking-tight">You ordered {plural(n, "cab")}.</p>
              <p className="mt-2 max-w-xs text-pretty text-sm leading-relaxed text-ink-muted">{verdict(n)}</p>
            </>
          )}
        </div>
        {!done && (
          <>
            <Route />
            {/* It moves under the thumb but never says it heard you. That is the whole problem. */}
            <button type="button" onClick={press} onKeyDown={noRepeat} className={`${bigButton} ${pressable}`}>
              Book cab
            </button>
          </>
        )}
      </Trip>
      {done && (
        <div className={`${stage} px-4 py-4`}>
          <div className="relative h-8" aria-hidden="true">
            <span className="absolute inset-x-0 top-3 border-t border-rule" />
            {presses.map((at, i) => (
              <span
                key={i}
                style={{ left: `${Math.min(at / WAIT, 1) * 100}%` }}
                className={`absolute top-3 size-2.5 -translate-y-1/2 rounded-full ${i ? (at > WAIT * 0.97 ? "-translate-x-full bg-pink-500" : "-translate-x-1/2 bg-pink-500") : "bg-sky-400"}`}
              />
            ))}
            <span className={`${mono} absolute left-0 top-5`}>0s</span>
            <span className={`${mono} absolute right-0 top-5`}>5s</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px]">
            <span>
              {n > 1 ? (
                <>
                  You trusted me for <strong className={bad}>{Math.max(0.1, presses[1] / 1000).toFixed(1)} seconds</strong>.
                </>
              ) : (
                <>
                  You trusted me for <strong className={good}>all 5 seconds</strong>.
                </>
              )}
            </span>
            <button type="button" onClick={reset} className={button}>
              Try again
            </button>
          </div>
        </div>
      )}
    </Frame>
  );
}

export function GuessThree() {
  const start = useRef<number | null>(null);
  const [holding, setHolding] = useState(false);
  const [held, setHeld] = useState<number | null>(null);

  const down = () => {
    if (start.current !== null) return;
    start.current = performance.now();
    setHolding(true);
  };
  const up = () => {
    if (start.current === null) return;
    setHeld((performance.now() - start.current) / 1000);
    start.current = null;
    setHolding(false);
  };

  const off = held === null ? 0 : held - 3;
  const close = Math.abs(off) < 0.15;
  const scale = Math.max(6, held ?? 0);

  return (
    <Frame caption="An app that says nothing leaves you alone with this clock.">
      <div className={`${stage} px-4 py-8 text-center`}>
        <p role="status" className="min-h-28 text-balance">
          {held === null || holding ? (
            <span className="text-sm text-ink-muted">{holding ? <span aria-hidden="true">…</span> : "Three seconds. No counting."}</span>
          ) : (
            <>
              <span className="block font-mono text-4xl tabular-nums tracking-tight">{held.toFixed(2)}s</span>
              <span className="mt-2 block text-sm text-ink-muted">
                {held < 0.4
                  ? "That was a tap. Hold it down."
                  : close
                    ? "Suspiciously good. Were you counting?"
                    : off < 0
                      ? `You let go ${Math.abs(off).toFixed(1)}s early. Your clock runs fast, so my delays feel longer to you.`
                      : `You held on ${off.toFixed(1)}s too long. Your clock runs slow. You’d make a patient customer.`}
              </span>
            </>
          )}
        </p>
        <div className="relative mx-auto my-6 h-2 max-w-sm rounded-full bg-neutral-200 dark:bg-white/10" aria-hidden="true">
          <span
            style={{ width: `${holding || held === null ? 0 : (held / scale) * 100}%` }}
            className={`block h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${close ? "bg-sky-400" : "bg-pink-500"}`}
          />
          <span style={{ left: `${(3 / scale) * 100}%` }} className="absolute -top-1.5 h-5 w-px bg-ink" />
          <span style={{ left: `${(3 / scale) * 100}%` }} className={`${mono} absolute top-4 -translate-x-1/2`}>3s</span>
        </div>
        <button
          type="button"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            down();
          }}
          onPointerUp={up}
          onPointerCancel={up}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key !== " " && e.key !== "Enter") return;
            e.preventDefault();
            down();
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") up();
          }}
          onBlur={up}
          style={{ WebkitTouchCallout: "none" }}
          className={`${bigButton} mt-3 !touch-none transition-transform duration-150 motion-reduce:transition-none ${holding ? "scale-[0.97]" : ""}`}
        >
          {holding ? "Let go at three" : held === null ? "Hold" : "Hold again"}
        </button>
      </div>
    </Frame>
  );
}

const SAME = 4000;
const steps = ["Sending your request", "The server has it", "Asking for approval", "Nearly there"];

function Wait({ kind, name, onDone }: { kind: number; name: string; onDone: () => void }) {
  const [state, setState] = useState<"idle" | "waiting" | "done">("idle");
  const [step, setStep] = useState(0);

  const run = () => {
    setState("waiting");
    setStep(0);
  };

  useEffect(() => {
    if (state !== "waiting") return;
    const tick = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), SAME / steps.length);
    const end = setTimeout(() => {
      setState("done");
      onDone();
    }, SAME);
    return () => {
      clearInterval(tick);
      clearTimeout(end);
    };
  }, [state, onDone]);

  return (
    <div className={`${card} flex min-w-0 flex-col p-3`}>
      <p className={mono}>{name}</p>
      <p role="status" className="grid min-h-20 flex-1 place-items-center text-center text-[13px] leading-snug text-ink-soft">
        {state === "done" && (
          <span className={`flex items-center gap-1.5 ${good}`}>
            <Check size={15} aria-hidden="true" /> Requested
          </span>
        )}
        {state === "waiting" && kind === 1 && (
          <span className="size-5 rounded-full border-2 border-rule border-t-ink motion-safe:animate-spin">
            <span className="sr-only">Loading</span>
          </span>
        )}
        {state === "waiting" && kind === 2 && <span>{steps[step]}</span>}
      </p>
      <button
        type="button"
        onClick={() => state !== "waiting" && run()}
        aria-label={`Book with ${name}`}
        className={`h-9 rounded-lg bg-ink text-[13px] font-medium text-paper ${pressable}`}
      >
        {state === "done" ? "Again" : "Book"}
      </button>
    </div>
  );
}

const names = ["Cab A", "Cab B", "Cab C"];

export function ThreeWaits() {
  const [tried, setTried] = useState([false, false, false]);
  const [pick, setPick] = useState<number | null>(null);
  const [marks] = useState(() =>
    [0, 1, 2].map((i) => () => setTried((all) => all.map((done, j) => done || i === j))),
  );
  const ready = tried.every(Boolean);

  return (
    <Frame caption={pick === null ? "Try all three to unlock the question." : "Same wait. Different company."}>
      <div className={`${stage} grid gap-1.5 p-1.5 sm:grid-cols-3`}>
        {names.map((name, i) => (
          <Wait key={name} kind={i} name={name} onDone={marks[i]} />
        ))}
      </div>
      <div className={`${stage} min-h-28 px-4 py-4 text-center`}>
        <div role="status">
          {pick !== null && (
            <>
              <p className="text-lg font-semibold tracking-tight">They all took exactly 4 seconds.</p>
              <p className="mx-auto mt-1.5 max-w-sm text-pretty text-[13px] leading-relaxed text-ink-muted">
                {pick === 0
                  ? "You picked the one that said nothing at all. I admire that, and I have no explanation for it."
                  : pick === 1
                    ? "You picked the spinner. It told you one thing, that something was alive in there, and that was enough."
                    : "You picked the one that talked to you. It wasn’t quicker. It was just better company."}
              </p>
            </>
          )}
        </div>
        {pick === null && (
          <>
            <p className={`text-[13px] ${ready ? "" : "text-ink-muted"}`}>Which one felt fastest?</p>
            <div className="mt-3 flex justify-center gap-2">
              {names.map((name, i) => (
                <button key={name} type="button" disabled={!ready} onClick={() => setPick(i)} className={button}>
                  {name}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </Frame>
  );
}

function Tickets({ count, same, lost }: { count: number; same: boolean; lost: boolean }) {
  const cabs = same ? Math.min(count, 1) : count;
  return (
    <div className="flex min-h-52 flex-col justify-between gap-5">
      <div className="flex flex-wrap content-start gap-1.5" aria-hidden="true">
        {Array.from({ length: Math.min(count, 9) }, (_, i) => (
          <span
            key={i}
            className={`${card} border-dashed px-2 py-1 font-mono text-[11px] ${same ? good : i ? bad : "text-ink-soft"}`}
          >
            #{same ? 417 : 417 + i}
          </span>
        ))}
        {count > 9 && <span className={`${mono} py-1`}>+{count - 9}</span>}
      </div>
      {count > 0 ? (
        <Cabs count={cabs} max={9} />
      ) : (
        <p className={`${mono} text-center`}>no cabs yet</p>
      )}
      <p className={`${mono} text-center`}>{count === 0 ? "\u00a0" : lost ? "phone: did it work?" : "phone: requested ✓"}</p>
    </div>
  );
}

export function TicketDemo() {
  const [count, setCount] = useState(0);
  const [lost, setLost] = useState(true);
  return (
    <Compare
      caption="Two phones, one nervous thumb. Press as often as you like."
      wrong={{
        setting: "new ticket every press",
        body: <Tickets count={count} same={false} lost={lost} />,
        note: count ? `${count === 1 ? "1 press" : `${count} presses`}, ${plural(count, "cab")}.` : "Every press is a new booking.",
      }}
      right={{
        setting: "one ticket per decision",
        body: <Tickets count={count} same lost={lost} />,
        note: count > 1 ? "I already have #417. Here’s your cab." : count ? "New ticket. One cab." : "Every press is the same booking.",
      }}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Toggle label="Lose the reply" checked={lost} onChange={setLost} />
          <span className="flex gap-2">
            <button type="button" onClick={() => setCount(0)} disabled={!count} className={button}>
              Clear
            </button>
            <button
              type="button"
              onClick={() => setCount((n) => n + 1)}
              onKeyDown={noRepeat}
              className="touch-manipulation rounded-full bg-ink px-4 py-1.5 text-[13px] font-medium text-paper transition-transform active:scale-95 motion-reduce:transition-none"
            >
              {count ? "Press again" : "Book cab"}
            </button>
          </span>
        </div>
      }
    />
  );
}

const replies = [
  "Got it. Booking your cab.",
  "Still on it. That’s the same cab.",
  "Yes, I heard you.",
  "One cab. Promise.",
  "You can stop whenever you like.",
  "This is quite relaxing, isn’t it?",
];

export function PressAgain() {
  const before = useFirstRun();
  const { presses, done, press, reset } = usePresses();
  const n = presses.length;

  return (
    <Frame caption={done ? "Thanks for pressing." : "Five seconds, same as before."}>
      <Trip>
        <div role="status" className="contents">
          {done && (
            <>
              <Cabs count={1} />
              <p className="mt-7 text-2xl font-semibold tracking-tight">
                {n === 1 ? "You pressed once." : `You pressed ${n} times.`} One cab is coming.
              </p>
              <p className="mt-2 max-w-sm text-pretty text-sm leading-relaxed text-ink-muted">
                {before > 1
                  ? `At the top of this page the same thumb ordered ${before}. You didn’t get more patient. The button got better manners.`
                  : n > 1
                    ? "Every press got an answer. None of them got you a second cab."
                    : "You never had to wonder. That’s all a good button is."}
              </p>
            </>
          )}
        </div>
        {!done && (
          <>
            <Route />
            <button
              type="button"
              onClick={press}
              onKeyDown={noRepeat}
              className={`${bigButton} relative overflow-hidden ${pressable}`}
            >
              {n > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-full origin-left bg-sky-400/40 motion-reduce:hidden motion-safe:animate-[fill-up_5s_linear_both]"
                />
              )}
              <span className="relative">{n ? "Booking…" : "Book cab"}</span>
            </button>
          </>
        )}
        {!done && (
          <p role="status" className="mt-4 h-5 text-[13px] text-ink-muted">
            {n > 0 && replies[Math.min(n, replies.length) - 1]}
          </p>
        )}
        {done && (
          <button type="button" onClick={reset} className={`${button} mt-6`}>
            Press it some more
          </button>
        )}
      </Trip>
    </Frame>
  );
}
