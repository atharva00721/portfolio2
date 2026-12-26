"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Choice, Frame, button, mono, stage } from "./Demo";

const FALLBACK = "dodgy leftovers";
let excuse = "";
const listeners = new Set<() => void>();
const say = (text: string) => {
  excuse = text.trim();
  listeners.forEach((listener) => listener());
};
const useExcuse = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => excuse,
    () => "",
  ) || FALLBACK;

const main = "min-h-12 rounded-xl bg-ink px-5 text-sm font-medium text-paper";
const second = "min-h-12 rounded-xl border border-neutral-300 px-5 text-sm transition-colors hover:border-ink-muted dark:border-white/15";
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}\u00a0s`;
const note = (words: string) => `Off sick today: ${words}.`;

const steps = (words: string) => [
  { ask: "Clear your morning?", detail: "Three meetings", who: "your calendar" },
  { ask: "Move your 10am to Thursday?", detail: "Quarterly check-in", who: "4 people" },
  { ask: "Tell Priya?", detail: `“${note(words)}”`, who: "your manager" },
  { ask: "Post it in #general?", detail: `“${note(words)}”`, who: "212 people" },
];

const REPLIES = [
  ["Dave", "Hope it passes."],
  ["Anjali", "Oh no. All of it?"],
  ["Facilities", "Which bathroom?"],
  ["Marcus", "was this meant for here"],
  ["The CEO", "Noted."],
];

type Answer = { yes: boolean; ms: number };

/** Four identical requests for a yes. One of them is not like the others. */
export function Morning() {
  const words = useExcuse();
  const [draft, setDraft] = useState("");
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const shown = useRef(0);
  const yes = useRef<HTMLButtonElement>(null);
  const cards = steps(words);
  const done = answers.length === cards.length;

  useEffect(() => {
    if (step >= 0) shown.current = performance.now();
  }, [step]);

  const answer = (value: boolean) => {
    const ms = performance.now() - shown.current;
    // The second half of a double press shouldn't count as an answer.
    if (ms < 180 || done) return;
    setAnswers([...answers, { yes: value, ms }]);
    setStep(step + 1);
  };
  const restart = () => {
    setStep(-1);
    setAnswers([]);
    setDraft("");
    say("");
  };

  const card = cards[step];
  const first = answers[0];
  const last = answers[3];

  return (
    <Frame caption={done ? "Your words, where you put them." : "Nothing is sent anywhere. It only looks that way."}>
      {step < 0 && (
        <form
          className={`${stage} flex min-h-80 flex-col justify-center px-4 py-6 sm:px-6`}
          onSubmit={(e) => {
            e.preventDefault();
            say(draft);
            setStep(0);
            requestAnimationFrame(() => yes.current?.focus({ preventScroll: true }));
          }}
        >
          <label htmlFor="excuse" className="text-[15px]">You’re not going in. Tell your manager why.</label>
          <div className="mt-3 flex gap-2">
            <input
              id="excuse"
              value={draft}
              maxLength={50}
              autoComplete="off"
              placeholder={FALLBACK}
              onChange={(e) => {
                setDraft(e.target.value);
                say(e.target.value);
              }}
              className="h-12 min-w-0 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-base outline-none placeholder:text-neutral-400 focus:border-ink dark:border-white/15 dark:bg-[#1a1a1a]"
            />
            <button type="submit" className={main}>Sort it out</button>
          </div>
        </form>
      )}

      {card && (
        <div className={`${stage} flex min-h-80 flex-col justify-between p-4 sm:p-6`}>
          <p className={mono}>Assistant needs a yes · {step + 1} of {cards.length}</p>
          <div role="status">
            <p className="text-xl font-semibold tracking-tight">{card.ask}</p>
            <p className="mt-2 text-[15px] leading-snug text-ink-soft [overflow-wrap:anywhere]">{card.detail}</p>
            <p className="mt-1 text-sm text-ink-muted">{card.who}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => answer(false)} onKeyDown={(e) => e.repeat && e.preventDefault()} className={second}>No</button>
            <button ref={yes} type="button" onClick={() => answer(true)} onKeyDown={(e) => e.repeat && e.preventDefault()} className={main}>Yes</button>
          </div>
        </div>
      )}

      {done && (
        <>
          <div className={`${stage} min-h-80 p-4 sm:p-6`}>
            <p className={mono}>{last.yes ? "#general · 212 people" : "Priya · direct message"}</p>
            {last.yes ? (
              <ul className="mt-3 space-y-2.5 text-[15px] leading-snug">
                <li className="rounded-xl bg-ink px-4 py-3 text-paper [overflow-wrap:anywhere]"><b className="font-semibold">You</b> {note(words)}</li>
                {REPLIES.map(([who, text], i) => (
                  <li key={who} style={{ animationDelay: `${600 + i * 550}ms` }} className="walk-up !block px-4 py-1">
                    <b className="font-semibold">{who}</b> <span className="text-ink-soft">{text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl bg-ink px-4 py-3 text-[15px] text-paper [overflow-wrap:anywhere]">
                {answers[2].yes ? note(words) : "You didn’t tell Priya either. Bold way to take a day off."}
              </p>
            )}
          </div>
          <div className={`${stage} flex min-h-36 flex-col items-center justify-center gap-2.5 px-4 py-5 text-center`}>
            <p role="status" className="text-balance text-xl font-semibold leading-snug tracking-tight">
              {last.yes ? "212 people know why you’re off." : "You said no to that one."}
            </p>
            <p className="text-balance text-sm text-ink-muted">
              {!last.yes
                ? "Nobody will ever thank you for it."
                : last.ms >= first.ms
                  ? `You gave 212 people ${seconds(last.ms)}. That’s longer than your calendar got, and still yes.`
                  : `You gave your calendar ${seconds(first.ms)}. You gave 212 people ${seconds(last.ms)}.`}
            </p>
            <button type="button" onClick={restart} className={button}>Call in sick again</button>
          </div>
        </>
      )}
    </Frame>
  );
}

const LATE = 1800;
type Covers = "job" | "opened";

/** The same yes, on a card that is still being written while you read it. */
export function LateLine() {
  const words = useExcuse();
  const [covers, setCovers] = useState<Covers>("job");
  const [seen, setSeen] = useState(false);
  const [added, setAdded] = useState(false);
  const [pressed, setPressed] = useState<{ early: boolean } | null>(null);
  const [extra, setExtra] = useState<boolean | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.7 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || added || pressed) return;
    const timer = setTimeout(() => setAdded(true), LATE);
    return () => clearTimeout(timer);
  }, [seen, added, pressed]);

  const reset = (next = covers) => {
    setCovers(next);
    setAdded(false);
    setPressed(null);
    setExtra(null);
  };
  const posted = pressed && (covers === "job" || extra === true);
  const showsLate = added || (pressed && covers === "job");

  let headline = "";
  let line = "";
  if (pressed && covers === "job") {
    headline = "#general got it too.";
    line = pressed.early ? "You pressed before the second line turned up. It counted anyway." : "The second line slid in while you were reading, and your yes took it.";
  } else if (pressed) {
    headline = extra === null ? "Only Priya. The new line is waiting." : extra ? "Now #general knows. You asked." : "Only Priya. Lovely.";
    line = extra === null ? "It wasn’t part of the question you were asked, so it needs a yes of its own." : "Two questions for two things.";
  }

  return (
    <Frame caption="The card can still change after it opens. The question is what your yes is for.">
      <div ref={box} className={`${stage} p-4 sm:p-6`}>
        <p className={mono}>Assistant needs a yes</p>
        {/* A fixed height, so the button never moves under the thumb. */}
        <ul className="mt-3 h-44 space-y-2 text-[15px] leading-snug">
          <li className="rounded-xl border border-neutral-300 px-4 py-3 dark:border-white/15">
            Tell Priya
            <span className="block truncate text-sm text-ink-muted">“{note(words)}”</span>
          </li>
          {showsLate && (
            <li className="walk-up !block rounded-xl border border-neutral-300 px-4 py-3 dark:border-white/15">
              Post it in #general
              <span className={`block text-sm ${posted ? "text-pink-600 dark:text-pink-400" : "text-ink-muted"}`}>{posted ? "sent to 212 people" : "212 people"}</span>
            </li>
          )}
        </ul>
        {pressed && covers === "opened" && extra === null ? (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => { setAdded(true); setExtra(false); }} className={main}>Not #general</button>
            <button type="button" onClick={() => { setAdded(true); setExtra(true); }} className={second}>Post it too</button>
          </div>
        ) : (
          <button type="button" aria-disabled={!!pressed} onClick={() => { if (!pressed) { setPressed({ early: !added }); if (covers === "opened") setAdded(true); } }} className={`${main} w-full aria-disabled:opacity-40`}>
            Yes
          </button>
        )}
      </div>
      <div className={`${stage} flex min-h-52 flex-col justify-between gap-4 px-4 py-4 text-center`}>
        <Choice label="Your yes covers" value={covers} onChange={reset} options={[{ value: "job", label: "The whole job" }, { value: "opened", label: "What it first asked" }]} />
        <div role="status">
          <p className="text-balance text-lg font-semibold leading-snug tracking-tight">{headline}</p>
          <p className="mt-1.5 text-balance text-sm text-ink-muted">{line}</p>
        </div>
        <button type="button" onClick={() => reset()} className={`${button} mx-auto ${pressed ? "" : "invisible"}`}>Again</button>
      </div>
    </Frame>
  );
}
