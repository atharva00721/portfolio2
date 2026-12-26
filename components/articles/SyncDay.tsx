"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Frame, button, card, mono, stage } from "./Demo";
import { Robot } from "./Robot";

const DEALS = ["Acme", "Bolt", "Crumb"] as const;
type Deal = (typeof DEALS)[number];

// One made-up working day, in seconds. Both rounds play exactly this.
const CHANGES: { t: number; deal: Deal; to: string }[] = [
  { t: 0, deal: "Acme", to: "talking" },
  { t: 0, deal: "Bolt", to: "talking" },
  { t: 0, deal: "Crumb", to: "talking" },
  { t: 1, deal: "Acme", to: "quote sent" },
  { t: 2.4, deal: "Bolt", to: "won" },
  { t: 2.8, deal: "Crumb", to: "on hold" },
  { t: 4.6, deal: "Acme", to: "on hold" },
  { t: 5, deal: "Bolt", to: "lost" },
  { t: 6.8, deal: "Crumb", to: "quote sent" },
  { t: 7.1, deal: "Acme", to: "won" },
  { t: 8.8, deal: "Bolt", to: "back on" },
  { t: 9, deal: "Crumb", to: "won" },
  { t: 9.2, deal: "Acme", to: "lost" },
  { t: 11, deal: "Crumb", to: "lost" },
  { t: 11.2, deal: "Bolt", to: "won" },
  { t: 12.9, deal: "Acme", to: "back on" },
  { t: 13.1, deal: "Bolt", to: "signed" },
  { t: 13.3, deal: "Crumb", to: "won" },
];
const QUESTIONS: { t: number; deal: Deal }[] = [
  { t: 3.7, deal: "Bolt" },
  { t: 5.9, deal: "Acme" },
  { t: 8, deal: "Crumb" },
  { t: 10, deal: "Bolt" },
  { t: 12, deal: "Crumb" },
  { t: 14, deal: "Acme" },
];
const END = 15.4;
// Looking something up takes a moment. That is the price of not keeping a copy.
const LOOK = 0.6;

type Tap = { t: number; deal: Deal };
const truth = (deal: Deal, t: number) => CHANGES.findLast((c) => c.deal === deal && c.t <= t)!.to;
const copied = (taps: Tap[], deal: Deal, t: number) => truth(deal, taps.findLast((c) => c.deal === deal && c.t <= t)?.t ?? 0);

type Act = "ready" | "tape" | "tired" | "one" | "rest";

/** The reader keeps the assistant's copy up to date, then watches the same day without one. */
export function SyncDay() {
  const [act, setAct] = useState<Act>("ready");
  const [t, setT] = useState(0);
  const [taps, setTaps] = useState<Tap[]>([]);
  const [run, setRun] = useState(0);

  const playing = act === "tape" || act === "one";
  const one = act === "one" || act === "rest";

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    // Nobody needs the second day at full length.
    const rate = act === "one" ? 2 : 1;
    const tick = (now: number) => {
      // The first frame can be stamped a hair before the effect ran.
      clock += Math.min(0.1, Math.max(0, now - last) / 1000) * rate;
      last = now;
      setT(Math.min(clock, END));
      if (clock >= END) setAct(act === "tape" ? "tired" : "rest");
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [act, playing, run]);

  useEffect(() => {
    if (act !== "tired") return;
    const timer = setTimeout(() => {
      setT(0);
      setAct("one");
    }, 3800);
    return () => clearTimeout(timer);
  }, [act]);

  const start = (which: "tape" | "one") => {
    if (which === "tape") setTaps([]);
    setT(0);
    setRun(run + 1);
    setAct(which);
  };

  const wrong = QUESTIONS.filter((q) => copied(taps, q.deal, q.t) !== truth(q.deal, q.t)).length;
  const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
  const message = {
    ready: "Six questions are coming. Keep its copy right.",
    tape: "Tap a line on the right to copy it.",
    tired: wrong
      ? `You copied ${times(taps.length)}. It was still wrong ${times(wrong)}.`
      : `Never wrong! You copied ${times(taps.length)} and did nothing else.`,
    one: "Same day again. This one keeps no copy.",
    rest: wrong
      ? `You: ${taps.length} copied, ${wrong} wrong. It: none copied, none wrong, a bit slower.`
      : `You: ${taps.length} copied, none wrong. It: none copied, none wrong, a bit slower.`,
  }[act];

  const asked = QUESTIONS.filter((q) => act !== "ready" && q.t <= t);
  const latest = asked[asked.length - 1];
  const looking = one && latest && t < latest.t + LOOK;
  const says = latest && (one ? truth(latest.deal, latest.t) : copied(taps, latest.deal, latest.t));
  const right = latest && says === truth(latest.deal, latest.t);

  return (
    <Frame caption="A made-up team that cannot make up its mind.">
      <div className="grid grid-cols-2 gap-1.5">
        <div className={`${stage} p-2 sm:p-3`}>
          <p className={`${mono} pb-2 text-center`}>the team’s notebook</p>
          <ul className="space-y-1.5">
            {DEALS.map((deal) => {
              const to = truth(deal, t);
              return (
                <li key={deal} className={`${card} min-h-14 px-3 py-2 transition-colors ${looking && latest.deal === deal ? "!border-sky-400" : ""}`}>
                  <span className="block text-xs text-ink-muted">{deal}</span>
                  {/* A new key replays the little entrance, so a change catches the eye. */}
                  <span key={to} className="walk-up font-serif text-lg italic leading-snug">{to}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className={`${stage} p-2 sm:p-3`}>
          <p className={`${mono} pb-2 text-center`}>{one ? "the assistant" : "the assistant’s copy"}</p>
          {one ? (
            <div className="flex h-[11.25rem] w-full flex-col items-center justify-center gap-3 text-center text-[13px] leading-snug text-ink-muted">
              <svg viewBox="-22 -54 44 58" aria-hidden="true" className="h-24">
                <Robot x={0} y={0} look={looking ? -1 : 0} />
              </svg>
              <span className={looking ? "text-ink" : ""}>{looking ? `Reading ${latest.deal}…` : "No notebook. It reads yours."}</span>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {DEALS.map((deal) => {
                const has = copied(taps, deal, t);
                return (
                  <li key={deal}>
                    <button
                      type="button"
                      aria-label={`Copy ${deal} across. The copy says ${has}.`}
                      aria-disabled={act !== "tape"}
                      onClick={() => act === "tape" && setTaps([...taps, { t, deal }])}
                      className={`${card} block min-h-14 w-full touch-manipulation px-3 py-2 text-left transition-[transform,border-color] active:scale-[0.97] ${act === "tape" ? "!border-amber-400/70 hover:!border-amber-400" : ""}`}
                    >
                      <span className="block text-xs text-ink-muted">{deal}</span>
                      <span key={has} className="walk-up font-serif text-lg italic leading-snug">{has}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className={`${stage} px-3 py-3 sm:px-4`}>
        <div className="flex min-h-11 items-center justify-between gap-3 text-[15px]">
          {latest ? (
            <>
              <span key={latest.t} className="walk-up rounded-2xl rounded-bl-sm bg-neutral-200 px-3.5 py-2 dark:bg-[#2a2a2a]">How’s {latest.deal}?</span>
              <span className={`rounded-2xl rounded-br-sm px-3.5 py-2 ${looking ? "text-ink-muted" : right ? "bg-ink text-paper" : "border border-pink-500 bg-pink-500/10"}`}>
                {looking ? "One moment…" : `It’s ${says}.`}
              </span>
            </>
          ) : (
            <span className="w-full text-center text-[13px] text-ink-muted">The boss hasn’t asked anything yet.</span>
          )}
        </div>
        <ol aria-label="Answers so far" className="mt-3 flex justify-center gap-2">
          {QUESTIONS.map((q) => {
            const done = act !== "ready" && t >= q.t + (one ? LOOK : 0);
            const ok = one || copied(taps, q.deal, q.t) === truth(q.deal, q.t);
            return (
              <li
                key={q.t}
                className={`grid size-6 place-items-center rounded-full border ${!done ? "" : ok ? "border-sky-500 bg-sky-400 text-black" : "border-pink-500 bg-pink-500 text-white"}`}
              >
                <span className="sr-only">{!done ? "Not asked yet" : ok ? "Right" : "Wrong"}</span>
                {done && (ok ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : <X size={13} strokeWidth={3} aria-hidden="true" />)}
              </li>
            );
          })}
        </ol>
      </div>

      <div className={`${stage} flex min-h-48 flex-col items-center justify-center gap-4 px-4 py-4 text-center sm:min-h-40`}>
        <p role="status" className="min-h-14 content-center text-balance text-xl font-semibold leading-snug tracking-tight sm:min-h-7">
          <span key={act} className="walk-up">{message}</span>
        </p>
        <div className="flex min-h-9 flex-wrap justify-center gap-2">
          {act === "ready" && (
            <button type="button" onClick={() => start("tape")} className={`${button} !border-ink !bg-ink !px-5 text-paper`}>
              Start the day
            </button>
          )}
          {act === "rest" && (
            <>
              <button type="button" onClick={() => start("tape")} className={button}>
                Let me try again
              </button>
              <button type="button" onClick={() => start("one")} className={button}>
                Replay the day without a copy
              </button>
            </>
          )}
        </div>
      </div>
    </Frame>
  );
}
