"use client";

import { useRef, useState } from "react";
import { Frame, Slider, bad, badBox, button, card, goodBox, mono, stage } from "./Demo";

const said = "w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px]";
const them = `${said} self-start rounded-bl-sm bg-neutral-200 dark:bg-[#2a2a2a]`;
const you = `${said} self-end rounded-br-sm bg-ink text-paper`;
const primary = "h-11 w-full rounded-lg bg-ink text-sm font-medium text-paper";

const places = [
  { name: "Reminders", text: "No reminders yet." },
  { name: "Calendar", text: "Monday: lunch." },
  { name: "Tasks", text: "Buy a plant. Overdue." },
];

/** The reader asks for a reminder, waits for it, then goes looking. */
export function Remind() {
  const [step, setStep] = useState<"ask" | "done" | "monday">("ask");
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const looked = open.length === places.length;
  const again = () => {
    setStep("ask");
    setOpen([]);
    setFound(false);
  };

  return (
    <Frame caption="The workspace is made up. It’s based on a real bug.">
      <div className={`${stage} p-3 sm:p-5`}>
        <div role="status" className="flex min-h-40 flex-col gap-3">
          <p className={them}>Hi! What can I do for you?</p>
          {step !== "ask" && (
            <>
              <p className={you}>Remind me every Monday to call Acme.</p>
              <p className={them}>Done! I’ll remind you every Monday.</p>
            </>
          )}
          {step === "monday" && (
            <p className={`${mono} pt-2 text-center`}>Monday, 6pm. Nobody has mentioned Acme.</p>
          )}
        </div>
        {step === "monday" && (
          <>
            <div className="mt-4 grid gap-1.5 sm:grid-cols-3">
              {places.map((p) => {
                const seen = open.includes(p.name);
                return (
                  <button
                    key={p.name}
                    type="button"
                    aria-disabled={seen}
                    onClick={() => !seen && setOpen([...open, p.name])}
                    className={`${card} min-h-20 p-3 text-left transition-colors ${seen ? "" : "hover:border-ink-muted"}`}
                  >
                    <span className="block text-[13px] font-medium">{p.name}</span>
                    <span className="mt-1.5 block text-xs text-ink-muted">{seen ? p.text : "Look inside"}</span>
                  </button>
                );
              })}
            </div>
            {looked && (
              <button
                type="button"
                aria-disabled={found}
                onClick={() => setFound(true)}
                className={`mt-1.5 block min-h-20 w-full rounded-lg p-3 text-left ${found ? badBox : `${card} border-dashed hover:border-ink-muted`}`}
              >
                <span className="block text-[13px] font-medium">The assistant’s own drawer</span>
                <span className="mt-1.5 block text-xs text-ink-soft">
                  {found ? "Every Monday: call Acme. Deliver to: this drawer." : "You weren’t supposed to need this one."}
                </span>
              </button>
            )}
            <p role="status" className="min-h-14 pt-4 text-center text-[13px] text-ink-soft">
              {found
                ? "The reminder went off right on time. It told a drawer."
                : looked
                  ? "Not in any of your places. There is one more."
                  : "It said done. So where is it?"}
            </p>
          </>
        )}
        {/* One button throughout, so keyboard focus never gets lost. */}
        <button
          type="button"
          onClick={() => (step === "ask" ? setStep("done") : step === "done" ? setStep("monday") : again())}
          className={step === "monday" ? `${button} mx-auto block` : `${primary} mt-4`}
        >
          {step === "ask" ? "“Remind me every Monday to call Acme.”" : step === "done" ? "Lovely. Skip to Monday" : "Ask again"}
        </button>
      </div>
    </Frame>
  );
}

const ODDS = 0.02;

/** Each patch has a small chance of not surviving an update. */
export function Tape() {
  const [count, setCount] = useState(22);
  const [broken, setBroken] = useState<boolean[]>([]);
  const [updates, setUpdates] = useState(0);
  const [bad_ones, setBadOnes] = useState(0);
  const fell = broken.filter(Boolean).length;
  const chance = Math.round((1 - ODDS) ** count * 100);

  const update = () => {
    const next = Array.from({ length: count }, () => Math.random() < ODDS);
    setBroken(next);
    setUpdates(updates + 1);
    if (next.some(Boolean)) setBadOnes(bad_ones + 1);
  };
  return (
    <Frame caption="I made up the 1 in 50. The multiplying is real.">
      <div className={`${stage} p-4 sm:p-6`}>
        <div aria-hidden="true" className="mx-auto flex min-h-36 max-w-sm flex-wrap content-center justify-center gap-2">
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className={`h-5 w-10 rounded-[3px] border transition-transform duration-500 motion-reduce:transition-none ${
                broken[i] ? "translate-y-1.5 rotate-[24deg] border-pink-500 bg-pink-500/30" : `border-amber-500/60 bg-amber-400/70 ${i % 2 ? "-rotate-3" : "rotate-2"}`
              }`}
            />
          ))}
        </div>
        <div role="status" className="min-h-16 pt-3 text-center">
          <p className="text-lg font-semibold tracking-tight">
            {!updates ? "All holding." : fell ? `${fell} came off.` : "Everything held. This time."}
          </p>
          {updates > 0 && (
            <p className="mt-1 text-[13px] text-ink-muted">
              {updates} {updates === 1 ? "update" : "updates"}, <span className={bad_ones ? bad : ""}>{bad_ones} broke something</span>
            </p>
          )}
        </div>
        <button type="button" onClick={update} className={`${primary} mt-3`}>
          Update the engine
        </button>
      </div>
      <div className={`${stage} space-y-2 px-4 py-3`}>
        <Slider
          label="Patches"
          shown={`${count}`}
          min={1}
          max={40}
          value={count}
          onChange={(e) => {
            setCount(e.target.valueAsNumber);
            setBroken([]);
            setUpdates(0);
            setBadOnes(0);
          }}
        />
        <p className="text-[13px] text-ink-soft">
          Each has a 1 in 50 chance of breaking. All of them survive an update {chance}% of the time.
        </p>
      </div>
    </Frame>
  );
}

/** The reader is handed a zero, against the clock, then a slip that explains itself. */
export function Zero() {
  const [round, setRound] = useState(0);
  const [act, setAct] = useState<"ask" | "slip" | "none" | "look">("ask");
  const [took, setTook] = useState("");
  const since = useRef(0);
  const main = useRef<HTMLButtonElement>(null);
  const slip = round ? "Couldn’t count them. I don’t recognise this kind of deal." : "Open deals: 0";
  const answered = act === "none" || act === "look";
  const result =
    act === "look"
      ? round
        ? `Ten, in ${took} seconds. The slip told you to look, so you looked.`
        : `Ten, in ${took} seconds. Well caught. Nothing on that slip told you to check.`
      : round
        ? `${took} seconds, and there are ten. This time the slip did warn you.`
        : `${took} seconds! Very fast. There are ten.`;

  const choose = (pick: "none" | "look", now: number) => {
    setTook(((now - since.current) / 1000).toFixed(1));
    setAct(pick);
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  };
  const step = (now: number) => {
    if (act === "ask") {
      since.current = now;
      setAct("slip");
    } else {
      setRound(round ? 0 : 1);
      setAct("ask");
    }
  };
  return (
    <Frame caption={round ? "Same tool, same ten deals. Only the slip is different." : "The boss is waiting, and somebody is timing you."}>
      <div className={`${stage} flex min-h-[25rem] flex-col p-3 sm:min-h-[21rem] sm:p-5`}>
        <div className="flex flex-1 flex-col gap-3">
          <p className={them}>How many deals do we have open?</p>
          {act !== "ask" && (
            <div className={`${card} walk-up self-center border-dashed px-5 py-3 text-center`}>
              <p className={mono}>from the tool</p>
              <p className="mt-1 text-balance font-serif text-xl italic leading-snug">{slip}</p>
            </div>
          )}
          {answered && <p className={you}>{act === "none" ? "None at the moment!" : "One second, I’ll look myself."}</p>}
        </div>
        <div role="status">
          {answered && <p className={`mt-4 rounded-lg px-4 py-3 text-[13px] leading-relaxed ${act === "look" ? goodBox : badBox}`}>{result}</p>}
        </div>
        {act === "slip" ? (
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {([["none", "None at the moment!"], ["look", "One second, I’ll look myself."]] as const).map(([pick, text]) => (
              <button key={pick} type="button" onClick={(e) => choose(pick, e.timeStamp)} className={`${card} min-h-11 px-4 py-2.5 text-left text-sm transition-colors hover:border-ink-muted`}>
                {text}
              </button>
            ))}
          </div>
        ) : (
          <button ref={main} type="button" onClick={(e) => step(e.timeStamp)} className={`${primary} mt-3`}>
            {act === "ask" ? (round ? "Ask the tool again" : "Ask the tool") : round ? "Start over" : "Now fix the slip"}
          </button>
        )}
      </div>
    </Frame>
  );
}

const MONTHS = 24;
// Invented effort, in no particular unit. Borrowing starts cheap, and every change to it needs looking after.
const lines = {
  borrow: (changes: number, m: number) => 2 + changes * 0.25 + m * (0.25 + changes * 0.06),
  build: (changes: number, m: number) => 15 + m * (0.6 + changes * 0.012),
};

/** Where borrowing stops being the cheap option depends on how much the reader wants to change. */
export function Crossover() {
  const [changes, setChanges] = useState(4);
  const x = (m: number) => 14 + (m / MONTHS) * 332;
  const y = (v: number) => 196 - Math.min(v, 66) * 2.75;
  const path = (f: (c: number, m: number) => number) => `M${x(0)} ${y(f(changes, 0))}L${x(MONTHS)} ${y(f(changes, MONTHS))}`;
  let meet: number | null = null;
  for (let m = 0; m <= MONTHS && meet === null; m += 0.1) if (lines.borrow(changes, m) >= lines.build(changes, m)) meet = m;
  const month = meet === null ? null : Math.max(1, Math.round(meet));
  const verdict =
    month === null
      ? changes === 0
        ? "Borrow it and never look back."
        : "Borrow it. The tape is worth it."
      : `Building your own pays off after ${month} ${month === 1 ? "month" : "months"}.`;
  return (
    <Frame caption="I made up the numbers. The shape is what we ran into.">
      <div className={`${stage} p-3 sm:p-5`}>
        <p role="status" className="min-h-14 content-center text-balance text-center text-xl font-semibold leading-snug tracking-tight sm:min-h-8">{verdict}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-ink-soft">
          <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-amber-600" />borrow it and tape things on</span>
          <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-sky-600 dark:bg-sky-500" />build the middle yourself</span>
        </div>
        <svg viewBox="0 0 360 222" role="img" aria-label={`Total work over two years with ${changes} changes. ${verdict}`} className="mt-3 block h-auto w-full">
          <path d="M14 196H346" className="stroke-neutral-300 dark:stroke-white/15" />
          <text x="14" y="214" className="fill-ink-muted font-mono text-[10px]">day one</text>
          <text x="346" y="214" textAnchor="end" className="fill-ink-muted font-mono text-[10px]">two years</text>
          <text x="14" y="12" className="fill-ink-muted font-mono text-[10px]">work so far</text>
          <path d={path(lines.build)} className="fill-none stroke-sky-600 dark:stroke-sky-500" strokeWidth="2" strokeLinecap="round" />
          <path d={path(lines.borrow)} className="fill-none stroke-amber-600" strokeWidth="2" strokeLinecap="round" />
          {meet !== null && (
            <g>
              <path d={`M${x(meet)} ${y(lines.build(changes, meet))}V196`} className="stroke-ink-muted" strokeDasharray="2 4" />
              <circle cx={x(meet)} cy={y(lines.build(changes, meet))} r="5" className="fill-ink stroke-[#f7f7f7] dark:stroke-[#101010]" strokeWidth="2" />
            </g>
          )}
        </svg>
      </div>
      <div className={`${stage} px-4 py-3`}>
        <Slider label="Things you need it to do differently" shown={`${changes}`} min={0} max={30} value={changes} onChange={(e) => setChanges(e.target.valueAsNumber)} />
        <p className="mt-2 min-h-5 text-[13px] text-ink-muted">{changes > 20 ? "This is about where we were." : ""}</p>
      </div>
    </Frame>
  );
}
