"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Compare, Frame, bad, button, card, good, mono, stage } from "./Demo";

type Result = { solved: number; argued: number };

// The second box compares itself with how the first one went.
let first: Result | null = null;
const listeners = new Set<() => void>();
const useFirst = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => first,
    () => null,
  );

const field = `${card} h-11 min-w-0 flex-1 px-3 font-mono text-base outline-offset-2 sm:text-sm`;
const seconds = (n: number) => (n < 1 ? "under a second" : n < 1.5 ? "1 second" : `${Math.round(n)} seconds`);

function Puzzle({
  lines,
  answer,
  strict,
  onDone,
}: {
  lines: string[];
  answer: string;
  strict: boolean;
  onDone: (result: Result, typed: string) => void;
}) {
  const [text, setText] = useState("");
  const [tries, setTries] = useState<{ typed: string; reply: string }[]>([]);
  const [helped, setHelped] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const start = useRef(0);
  const right = useRef<number | null>(null);

  useEffect(() => {
    start.current = performance.now();
    input.current?.focus({ preventScroll: true });
  }, []);

  const submit = () => {
    const typed = text.trim();
    if (!typed) return;
    const now = (performance.now() - start.current) / 1000;
    const said: string[] = typed.toLowerCase().match(/[a-z]+/g) ?? [];
    const has = said.includes(answer);
    if (has) right.current ??= now;
    if (strict ? /^solve\s+/i.test(typed) && said.length === 2 && has : has) {
      onDone({ solved: right.current ?? now, argued: now - (right.current ?? now) }, typed);
      return;
    }
    setTries((all) => [...all, { typed, reply: strict ? "Invalid." : "Not that one. Look at how each line starts." }]);
    setText("");
    input.current?.focus({ preventScroll: true });
  };

  const stuck = strict && tries.length >= 3;
  return (
    <div className={`${stage} p-4 sm:p-6`}>
      <p className="text-center font-mono text-sm leading-7">
        {lines.map((l) => (
          <span key={l} className="block">{l}</span>
        ))}
      </p>
      <form
        className="mx-auto mt-6 flex max-w-sm gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          ref={input}
          aria-label="Your answer"
          placeholder="The word is…"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={60}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={field}
        />
        <button className="rounded-lg bg-ink px-4 text-sm font-medium text-paper">Enter</button>
      </form>
      <div className="mx-auto mt-3 min-h-20 max-w-sm font-mono text-xs leading-6">
        <div role="status">
          {tries.slice(-2).map((t, i) => (
            <p key={tries.length + i} className="flex justify-between gap-3">
              <span className="min-w-0 truncate text-ink-muted">{t.typed}</span>
              <span className={`shrink-0 ${strict ? bad : ""}`}>{t.reply}</span>
            </p>
          ))}
          {helped && (
            <p className="text-ink-soft">
              Fine. It wants the word <strong>solve</strong> first, then your answer{tries.length > 5 ? `: solve ${answer}` : ""}.
            </p>
          )}
        </div>
        {stuck && !helped && (
          <button type="button" onClick={() => { setHelped(true); input.current?.focus({ preventScroll: true }); }} className="underline underline-offset-4">
            What does it want from me?
          </button>
        )}
      </div>
    </div>
  );
}

function Split({ result, label }: { result: Result; label?: string }) {
  const total = Math.max(0.1, result.solved + result.argued);
  return (
    <div>
      {label && <p className={`${mono} mb-1.5`}>{label}</p>}
      <div className="flex h-7 gap-0.5 overflow-hidden rounded-md" aria-hidden="true">
        <span className="bg-sky-400" style={{ width: `${(100 * result.solved) / total}%` }} />
        <span className="min-w-px flex-1 bg-pink-500" />
      </div>
      <p className="mt-2 flex justify-between gap-4 text-[13px]">
        <span className={good}>the puzzle, {seconds(result.solved)}</span>
        <span className={bad}>the box, {result.argued < 0.05 ? "none" : seconds(result.argued)}</span>
      </p>
    </div>
  );
}

export function StubbornBox() {
  const [phase, setPhase] = useState<"idle" | "on" | "done">("idle");
  const [result, setResult] = useState<Result>({ solved: 0, argued: 0 });
  return (
    <Frame caption={phase === "done" ? "Blue is you being clever. Pink is me being difficult." : "Four lines, one word."}>
      {phase === "idle" && (
        <div className={`${stage} grid min-h-64 place-items-center`}>
          <button type="button" onClick={() => setPhase("on")} className="rounded-xl bg-ink px-6 py-3 text-[15px] font-medium text-paper">
            Show me the puzzle
          </button>
        </div>
      )}
      {phase === "on" && (
        <Puzzle
          strict
          lines={["Check the signs.", "Open the gate.", "Descend the stairs.", "Enter the hall."]}
          answer="code"
          onDone={(r) => {
            first = r;
            listeners.forEach((listener) => listener());
            setResult(r);
            setPhase("done");
          }}
        />
      )}
      {phase === "done" && (
        <div className={`${stage} px-4 py-8 sm:px-8`}>
          <div role="status" className="mb-7 text-center">
            <p className="text-balance text-2xl font-semibold tracking-tight">
              {result.argued < 0.05 ? "First try. You’ve met this box before." : `You had it in ${seconds(result.solved)}.`}
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              {result.argued < 0.05 ? "Most people type the word and get told it’s invalid." : `Then you spent ${seconds(result.argued)} arguing with a text box.`}
            </p>
          </div>
          <Split result={result} />
          <div className="mt-5 text-center">
            <button type="button" onClick={() => setPhase("on")} className={button}>Again</button>
          </div>
        </div>
      )}
    </Frame>
  );
}

export function KinderBox() {
  const before = useFirst();
  const [done, setDone] = useState<{ result: Result; typed: string } | null>(null);
  const [on, setOn] = useState(false);
  return (
    <Frame caption={done ? "The best error message is the one nobody needs." : "Any way you like."}>
      {done ? (
        <div className={`${stage} px-4 py-8 sm:px-8`}>
          <div role="status" className="mb-7 text-center">
            <p className="text-2xl font-semibold tracking-tight">That’s it. Well done.</p>
            <p className="mt-2 break-words text-sm text-ink-muted">You typed “{done.typed}”, and I knew what you meant.</p>
          </div>
          <div className="space-y-5">
            {before && <Split result={before} label="the first box" />}
            <Split result={done.result} label="this one" />
          </div>
          <div className="mt-5 text-center">
            <button type="button" onClick={() => setDone(null)} className={button}>Again</button>
          </div>
        </div>
      ) : on ? (
        <Puzzle
          strict={false}
          lines={["Knock three times.", "Ignore the dog.", "Never mind the noise.", "Duck under the beam."]}
          answer="kind"
          onDone={(result, typed) => setDone({ result, typed })}
        />
      ) : (
        <div className={`${stage} grid min-h-64 place-items-center`}>
          <button type="button" onClick={() => setOn(true)} className="rounded-xl bg-ink px-6 py-3 text-[15px] font-medium text-paper">
            One more puzzle
          </button>
        </div>
      )}
    </Frame>
  );
}

/** The ten digits of an Indian mobile number, however they were typed. */
export function phone(typed: string) {
  const digits = typed.replace(/\D/g, "");
  const number = digits.replace(/^(0|91)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(number) ? number : null;
}

export function PhoneDemo() {
  const [typed, setTyped] = useState("+91 98765 43210");
  const strict = /^[6-9]\d{9}$/.test(typed);
  const number = phone(typed);
  const digits = typed.replace(/\D/g, "").length;
  const box = (ok: boolean, reply: string) => (
    <div className="py-3">
      <p className={`${card} truncate px-3 py-2.5 font-mono text-sm ${ok ? "" : "!border-pink-500"}`}>{typed || "\u00a0"}</p>
      <p className={`mt-2 min-h-10 text-xs leading-5 ${ok ? good : bad}`}>{reply}</p>
    </div>
  );
  return (
    <Compare
      caption="98765 43210 is a made-up number. Please don’t ring it."
      wrong={{
        setting: "box: my way only",
        body: box(strict, strict ? "Accepted." : "Invalid phone number."),
        note: strict ? "Lucky." : number ? "It can see all ten digits." : "Doesn’t say what’s wrong.",
      }}
      right={{
        setting: "box: any way you like",
        body: box(!!number, number ? `Got it: ${number.slice(0, 5)} ${number.slice(5)}` : digits < 10 ? `That’s ${digits} of 10 digits.` : "That doesn’t look like a mobile number. They start with 6 to 9."),
        note: number ? "Tidies up, then shows you what it kept." : "Says what’s missing.",
      }}
      controls={
        <>
          <input
            aria-label="A phone number"
            inputMode="tel"
            autoComplete="off"
            maxLength={24}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className={`${field} w-full`}
          />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {["98765-43210", "09876543210", "(+91) 98765 43210", "98765 432"].map((n) => (
              <button key={n} type="button" onClick={() => setTyped(n)} className={`${button} font-mono !text-xs`}>{n}</button>
            ))}
          </div>
        </>
      }
    />
  );
}
