"use client";

import { useRef, useState } from "react";
import { Choice, Compare, Frame, Slider, bad, badBox, button, card, goodBox, mono, stage } from "./Demo";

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

const names = ["Boss", "Captain", "Your Majesty"] as const;
type Name = (typeof names)[number];

function Desk({ book, says, owner }: { book: string; says: Name; owner: string }) {
  return (
    <div className="flex h-full flex-col gap-3">
      <div className={`${card} border-dashed px-3 py-2.5`}>
        <p className={mono}>{owner}</p>
        <p className="mt-1 font-serif text-lg italic leading-snug">{book}</p>
      </div>
      <p className={them}>Good morning, {says}.</p>
    </div>
  );
}

export function Notebooks() {
  const [name, setName] = useState<Name>("Boss");
  const [copy, setCopy] = useState<Name>("Boss");
  const stale = name !== copy;
  return (
    <Compare
      caption="Pressing the button fixes it. Somebody has to remember the button."
      wrong={{
        setting: "keeps its own notebook",
        body: <Desk owner="its notebook" book={`Call them ${copy}.`} says={copy} />,
        note: stale ? "Polite, and out of date." : "Right, for now.",
      }}
      right={{
        setting: "reads yours",
        body: <Desk owner="your settings" book={`Call me ${name}.`} says={name} />,
        note: "Right. There’s nothing to copy.",
      }}
      controls={
        <div className="space-y-3">
          <Choice label="Call me" value={name} options={names.map((n) => ({ value: n, label: n }))} onChange={setName} />
          <button type="button" aria-disabled={!stale} onClick={() => setCopy(name)} className={button}>
            Copy it across
          </button>
        </div>
      }
    />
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

/** The reader is handed a zero, first a bare one and then one that explains itself. */
export function Zero() {
  const [round, setRound] = useState(0);
  const [pick, setPick] = useState<"none" | "look" | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const slip = round ? "Couldn’t count them. I don’t recognise this kind of deal." : "Open deals: 0";
  const result = pick === "look"
    ? round
      ? "Ten. Checking was the obvious move this time, because the slip told you to."
      : "Ten. Well caught. Nothing on that slip told you to check."
    : round
      ? "There are ten. This time the slip did warn you."
      : "There are ten. You were quick, confident and wrong by all of them.";

  const choose = (p: "none" | "look") => {
    setPick(p);
    requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
  };
  return (
    <Frame caption={round ? "Same tool, same ten deals. Only the slip is different." : "The slip is all you’ve been given."}>
      <div className={`${stage} p-3 sm:p-5`}>
        <div className="flex flex-col gap-3">
          <p className={them}>How many deals do we have open?</p>
          <div className={`${card} rotate-1 self-center border-dashed px-5 py-3 text-center`}>
            <p className={mono}>from the tool</p>
            <p className="mt-1 text-balance font-serif text-xl italic leading-snug">{slip}</p>
          </div>
          {pick && <p className={you}>{pick === "none" ? "None at the moment!" : "One second, I’ll look myself."}</p>}
        </div>
        <div role="status">
          {pick && <p className={`mt-4 rounded-lg px-4 py-3 text-[13px] leading-relaxed ${pick === "look" ? goodBox : badBox}`}>{result}</p>}
        </div>
        {pick ? (
          <button
            ref={next}
            type="button"
            onClick={() => {
              setPick(null);
              setRound(round ? 0 : 1);
            }}
            className={`${primary} mt-3`}
          >
            {round ? "Start over" : "Now fix the slip"}
          </button>
        ) : (
          <div className="mt-4 grid gap-1.5 sm:grid-cols-2">
            <button type="button" onClick={() => choose("none")} className={`${card} min-h-11 px-4 py-2.5 text-left text-sm transition-colors hover:border-ink-muted`}>
              None at the moment!
            </button>
            <button type="button" onClick={() => choose("look")} className={`${card} min-h-11 px-4 py-2.5 text-left text-sm transition-colors hover:border-ink-muted`}>
              One second, I’ll look myself.
            </button>
          </div>
        )}
      </div>
    </Frame>
  );
}

const options = [
  { name: "Keep patching", good: "Nothing changes today.", catch: "Nothing changes today." },
  { name: "Keep the engine, bin the tape", good: "Quick, and most of the mess goes.", catch: "Still two notebooks, just thinner ones." },
  { name: "Copy the engine and own it", good: "Every feature on day one.", catch: "You now look after a large program you didn’t write." },
  { name: "Write everything yourself", good: "All yours, top to bottom.", catch: "First you rebuild retries, streaming and checking. Then you start." },
  { name: "Borrow a library, keep the notebook", good: "Someone else’s model plumbing, your memory.", catch: "Everything the old engine did for free is now your job.", ours: true },
];

/** Every choice has a catch, including the one we made. */
export function Options() {
  const [pick, setPick] = useState<number | null>(null);
  const chosen = pick === null ? null : options[pick];
  return (
    <Frame caption="Five doors, five catches.">
      <div className={`${stage} p-3 sm:p-5`}>
        <div role="group" aria-label="What would you do?" className="grid gap-1.5">
          {options.map((o, i) => (
            <button
              key={o.name}
              type="button"
              aria-pressed={pick === i}
              onClick={() => setPick(i)}
              className={`${card} min-h-11 px-4 py-2.5 text-left text-sm transition-colors hover:border-ink-muted aria-pressed:border-sky-500`}
            >
              {o.name}
            </button>
          ))}
        </div>
        <div role="status" className="mt-4 min-h-28 text-sm leading-relaxed">
          {chosen ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 px-1">
              <dt className="text-ink-muted">Nice</dt>
              <dd>{chosen.good}</dd>
              <dt className="text-ink-muted">The catch</dt>
              <dd className={bad}>{chosen.catch}</dd>
              {chosen.ours && <dd className="col-span-2 pt-1.5 text-ink-soft">This is the one we picked. We knew about the catch.</dd>}
            </dl>
          ) : (
            <p className="pt-4 text-center text-[13px] text-ink-muted">There isn’t a free one.</p>
          )}
        </div>
      </div>
    </Frame>
  );
}
