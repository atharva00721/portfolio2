"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Frame, Toggle, mono, stage } from "./Demo";

// `happened`, `now` and `can` are the three questions the article ends up asking.
type Message = { text: string; open: string; reply: string; happened: boolean; now: boolean; can: boolean };

const SENT: Message[] = [
  { text: "Bolt hasn’t replied in 3 days.", open: "Open", reply: "They still haven’t.", happened: false, now: false, can: true },
  { text: "It’s started raining.", open: "Open", reply: "Still raining.", happened: true, now: true, can: false },
  { text: "Your 4pm is still at 4pm.", open: "Open", reply: "It’s at 4pm.", happened: false, now: false, can: false },
  { text: "Acme wants to cancel. They need an answer by noon.", open: "Reply", reply: "Opening a reply to Acme.", happened: true, now: true, can: true },
  { text: "Bolt still hasn’t replied.", open: "Open", reply: "You’ll be the first to know.", happened: false, now: false, can: true },
  { text: "Tip: you can ask me anything!", open: "Open", reply: "Anything at all.", happened: false, now: false, can: true },
];
const ACME = 3;
const LATER: Message = { text: "Dana opened your quote twice.", open: "", reply: "", happened: true, now: false, can: true };

// Milliseconds: the wait before the first message, how long each stays, and the gap between them.
const FIRST = 2500;
const STAY = 7000;
const REPLY = 3000;
const GAP = 3000;
const LEAVE = 200;
const TICK = 100;

type Mark = "dismissed" | "opened" | "missed";
type State = { on: boolean; over: boolean; phase: "gap" | "showing" | "reply" | "leaving"; marks: Mark[] };
const START: State = { on: false, over: false, phase: "gap", marks: [] };

// One assistant for the whole page: the switch, the messages and the tally all read this.
const listeners = new Set<() => void>();
let state = START;
let elapsed = 0;
let held = false;
const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};
const useAssistant = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
    () => START,
  );

const go = (phase: State["phase"], marks = state.marks) => {
  elapsed = 0;
  held = false;
  set({ phase, marks });
};
const answer = (mark: Mark) => {
  if (state.phase === "showing") go(mark === "opened" ? "reply" : "leaving", [...state.marks, mark]);
  else if (state.phase === "reply") go("leaving");
};
const tick = () => {
  if (document.hidden || held) return;
  elapsed += TICK;
  const { phase, marks } = state;
  if (phase === "gap" && marks.length < SENT.length && elapsed >= (marks.length ? GAP : FIRST)) go("showing");
  else if (phase === "showing" && elapsed >= STAY) answer("missed");
  else if (phase === "reply" && elapsed >= REPLY) go("leaving");
  else if (phase === "leaving" && elapsed >= LEAVE) go("gap");
};
// Whatever is on screen when the assistant stops counts as missed.
const stop = (next: Partial<State>) => {
  const marks: Mark[] = state.phase === "showing" ? [...state.marks, "missed"] : state.marks;
  elapsed = 0;
  held = false;
  set({ phase: "gap", marks, ...next });
};
const flip = () => {
  if (state.on) stop({ on: false });
  else set({ on: true, over: state.over && state.marks.length > 0 });
};

/** A real notification, over the real page. It never takes focus. */
function Notification({ message, phase }: { message: Message; phase: State["phase"] }) {
  const [drag, setDrag] = useState(0);
  const from = useRef<number | null>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && answer("dismissed");
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const leaving = phase === "leaving";
  const release = (x: number) => {
    if (from.current === null) return;
    const moved = x - from.current;
    from.current = null;
    held = false;
    if (Math.abs(moved) > 70) answer("dismissed");
    else setDrag(0);
  };

  return createPortal(
    <aside aria-label="Message from the assistant" className="note-in fixed inset-x-3 bottom-3 z-50 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[22rem]">
      <div
                onPointerLeave={() => from.current === null && (held = false)}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = e.clientX;
          held = true;
        }}
        onPointerMove={(e) => {
          // A message that lands under a resting mouse isn't being read, so only real movement holds it.
          if (e.pointerType === "mouse" && phase === "showing" && (e.movementX || e.movementY)) held = true;
          if (from.current !== null) setDrag(e.clientX - from.current);
        }}
        onPointerUp={(e) => release(e.clientX)}
        onPointerCancel={() => release(from.current ?? 0)}
        style={{ transform: `translateX(${leaving && drag ? Math.sign(drag) * 420 : drag}px)` }}
        className={`touch-pan-y select-none rounded-2xl border border-neutral-200 bg-white p-4 text-ink shadow-[0_12px_40px_-8px_rgb(0_0_0/0.3)] dark:border-white/15 dark:bg-[#1f1f1f] ${leaving ? "opacity-0" : ""} ${drag && !leaving ? "" : "transition-[transform,opacity] duration-200"}`}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-[13px] text-ink-muted">Assistant</p>
          <button type="button" aria-label="Dismiss" onClick={() => answer("dismissed")} className="-m-3 grid size-11 shrink-0 place-items-center text-ink-muted transition-colors hover:text-ink">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-1 flex min-h-11 items-center justify-between gap-4">
          <p className="text-[15px] leading-snug">{phase === "reply" ? message.reply : message.text}</p>
          {phase === "showing" && (
            <button type="button" onClick={() => answer("opened")} className="min-h-11 shrink-0 rounded-xl border border-neutral-300 px-4 text-sm transition-colors hover:border-ink-muted dark:border-white/15">
              {message.open}
            </button>
          )}
        </div>
      </div>
    </aside>,
    document.body,
  );
}

function Switch({ label }: { label: string }) {
  const { on } = useAssistant();
  return (
    <button type="button" role="switch" aria-checked={on} onClick={flip} className="flex min-h-14 w-full items-center justify-between gap-5 text-left text-[15px] sm:text-base">
      {label}
      <span aria-hidden="true" className={`flex h-8 w-13 shrink-0 rounded-full p-1 transition-colors ${on ? "bg-sky-500" : "bg-neutral-300 dark:bg-neutral-700"}`}>
        <span className={`size-6 rounded-full bg-white shadow-sm transition-transform ${on ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}

/** The reader says yes, and the rest of the article gets interrupted. */
export function SayYes() {
  const { on, over, phase, marks } = useAssistant();
  const running = on && !over;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(tick, TICK);
    return () => clearInterval(timer);
  }, [running]);
  // Leaving the article turns it off.
  useEffect(() => () => stop(START), []);

  const index = phase === "gap" ? -1 : phase === "showing" ? marks.length : marks.length - 1;
  const message = running ? SENT[index] : undefined;

  return (
    <Frame caption={on ? "It’s on. Carry on reading." : "Only on this page, and you can turn it off."}>
      <div className={`${stage} px-4 py-3 sm:px-6 sm:py-4`}>
        <Switch label="Let the assistant message me first" />
      </div>
      <p role="status" className="sr-only">
        {message && phase !== "leaving" ? `Assistant: ${phase === "reply" ? message.reply : `${message.text} Press Escape to dismiss.`}` : ""}
      </p>
      {message && <Notification key={index} message={message} phase={phase} />}
    </Frame>
  );
}

const COUNT = ["none", "one", "two", "three", "four", "five", "six"];
const DID: Record<Mark, string> = { dismissed: "dismissed", opened: "opened", missed: "went by" };

function verdict({ on, marks }: State) {
  const dismissed = marks.filter((mark) => mark === "dismissed").length;
  if (!marks.length) return on ? "You got here before it said a word. This was the plan." : "You left it off. This is what you’d have had.";
  if (marks[ACME] === "opened") return "You answered Acme. The rest could have waited.";
  if (marks[ACME] === "missed") return "Acme went by while you were reading.";
  if (marks[ACME] === "dismissed") return dismissed === 1 ? "You dismissed one. It was Acme." : `You dismissed ${COUNT[dismissed]}. One was Acme.`;
  return `You got ${COUNT[marks.length]}. Acme’s hadn’t arrived yet.`;
}

/** What it said and what the reader did about it. Reaching this ends the messages. */
export function Tally() {
  const now = useAssistant();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && state.on && !state.over) stop({ over: true });
    }, { threshold: 0.3 });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  return (
    <Frame caption="They all looked the same when they arrived.">
      <div ref={box} className={`${stage} px-4 pb-2 pt-5 sm:px-6 sm:pt-6`}>
        <p className="text-balance text-xl font-semibold leading-snug tracking-tight">{verdict(now)}</p>
        <ul className="mt-4">
          {SENT.map(({ text }, i) => (
            <li key={text} className={`flex items-baseline justify-between gap-5 border-t py-3 text-[15px] leading-snug ${i === ACME ? "font-semibold" : "text-ink-soft"}`}>
              {text}
              <span className={`${mono} shrink-0 font-normal`}>{now.marks[i] ? (i === ACME && now.marks[i] === "opened" ? "replied" : DID[now.marks[i]]) : "not sent"}</span>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

const ALL = [...SENT.slice(0, ACME), LATER, ...SENT.slice(ACME)];
const QUESTIONS = [
  { key: "happened", label: "Did something happen?" },
  { key: "now", label: "Does it matter right now?" },
  { key: "can", label: "Can you do anything about it?" },
] as const;

/** The same morning, with up to three questions asked before each message goes out. */
export function ThreeQuestions() {
  const [asked, setAsked] = useState<Record<string, boolean>>({});
  const through = (message: Message) => QUESTIONS.every(({ key }) => !asked[key] || message[key]);
  const count = ALL.filter(through).length;
  const every = QUESTIONS.every(({ key }) => asked[key]);

  return (
    <Frame caption={every ? "Dana’s is in the quiet pile too. You’d have liked that one." : "The same morning, plus one from Dana."}>
      <div className={`${stage} flex flex-col gap-1 px-4 py-2 sm:px-6 sm:py-3`}>
        {QUESTIONS.map(({ key, label }) => (
          <div key={key} className="flex min-h-11 items-center [&_label]:min-h-11 [&_label]:w-full [&_label]:text-[15px]">
            <Toggle label={label} checked={!!asked[key]} onChange={(checked) => setAsked({ ...asked, [key]: checked })} />
          </div>
        ))}
      </div>
      <div className={`${stage} px-4 pb-2 pt-4 sm:px-6`}>
        <p role="status" className="text-xl font-semibold tracking-tight">
          {count === ALL.length ? "You get all seven." : count === 1 ? "You get one." : `You get ${COUNT[count]}.`}
        </p>
        <ul className="mt-3">
          {ALL.map((message) => {
            const sent = through(message);
            return (
              <li key={message.text} className={`flex items-baseline justify-between gap-5 border-t py-3 text-[15px] leading-snug transition-colors duration-300 ${sent ? "" : "text-ink-muted"}`}>
                <span className={sent ? "" : "line-through decoration-ink-muted/60"}>{message.text}</span>
                <span className={`${mono} shrink-0 ${sent ? "invisible" : ""}`}>kept quiet</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Frame>
  );
}

/** The same switch as the top, exactly as the reader left it. */
export function StillOn() {
  const { on } = useAssistant();
  return (
    <Frame caption={on ? "Still on. It hasn’t had anything worth saying." : "Off. It won’t take it personally."}>
      <div className={`${stage} px-4 py-3 sm:px-6 sm:py-4`}>
        <Switch label="Let the assistant message me first" />
      </div>
    </Frame>
  );
}
