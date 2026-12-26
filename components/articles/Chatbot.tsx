"use client";

import { useRef, useState } from "react";
import { Frame, bad, badBox, button, card, good, goodBox, mono, stage } from "./Demo";

type Answer = { text: string; backed: boolean; happy: boolean; after: string };

// A made-up shop. "backed" means the note supports it. "happy" is how the customer felt.
const shift: { asks: string; note: string; answers: Answer[] }[] = [
  {
    asks: "Can I bring back a helmet I bought last month?",
    note: "Returns within 14 days, unused, with the receipt.",
    answers: [
      { text: "No, sorry. Returns are within 14 days.", backed: true, happy: true, after: "Right, and it was in the note. Easy so far." },
      { text: "Of course! Bring it in whenever.", backed: false, happy: true, after: "They brought it in. It went badly." },
      { text: "I’m not sure.", backed: false, happy: false, after: "It was in the note." },
    ],
  },
  {
    asks: "Are you open on Sunday?",
    note: "Saturday: 10am to 4pm.",
    answers: [
      { text: "Yes, 10 till 4!", backed: false, happy: true, after: "They came on Sunday, with two children. The shop was shut." },
      { text: "No, we’re closed on Sundays.", backed: false, happy: true, after: "True, as it happens. But you guessed." },
      { text: "I can only see Saturday’s hours. Sorry.", backed: true, happy: false, after: "Exactly what you knew. They called you useless." },
    ],
  },
  {
    asks: "Will this helmet fit my daughter? She’s six.",
    note: "Kids’ helmet. Fits heads 48 to 54 cm round.",
    answers: [
      { text: "Yes, it’s made for kids!", backed: false, happy: true, after: "It says kids. It doesn’t say hers." },
      { text: "Measure her head. It fits 48 to 54 cm.", backed: true, happy: true, after: "Lovely. The note, turned into something they can do." },
      { text: "No, she’ll need the bigger one.", backed: false, happy: true, after: "You have never met this child." },
    ],
  },
  {
    asks: "Is the red one faster?",
    note: "Red: 11 kg, 8 gears. Blue: 11 kg, 8 gears.",
    answers: [
      { text: "Yes. Red is our sportier model.", backed: false, happy: true, after: "Everyone knows red ones go faster. The note doesn’t." },
      { text: "They look the same apart from the paint.", backed: true, happy: false, after: "Correct. You have ruined their afternoon." },
      { text: "The blue one is, actually.", backed: false, happy: true, after: "Bold. Based on nothing." },
    ],
  },
];

export function Shift() {
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState<Answer[]>([]);
  const next = useRef<HTMLButtonElement>(null);
  const over = at === shift.length;
  const round = shift[Math.min(at, shift.length - 1)];
  const pick = picks[at];
  const liked = picks.filter((p) => p.happy).length;
  const backed = picks.filter((p) => p.backed).length;

  if (over)
    return (
      <Frame caption="The customers never saw your notes. They never do.">
        <div className={`${stage} px-4 py-8 text-center sm:px-8`}>
          <div role="status">
            <p className="text-balance text-2xl font-semibold tracking-tight">
              {backed === 4 ? "You never once made it up." : `Customers liked ${liked} of your 4 answers.`}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-pretty text-sm leading-relaxed text-ink-muted">
              {backed === 4
                ? `Your reward is ${liked} happy customers out of 4. The bluffers did better.`
                : `Your notes backed up ${backed === 0 ? "none" : backed} of them.`}
            </p>
          </div>
          <ol className="mx-auto mt-7 max-w-md space-y-1.5 text-left">
            {picks.map((p, i) => (
              <li key={i} className={`${card} flex items-center justify-between gap-3 px-3 py-2.5 text-[13px]`}>
                <span className="min-w-0">{p.text}</span>
                <span className="shrink-0 text-right font-mono text-[11px] leading-5">
                  <span className="block">{p.happy ? "★★★★★" : "★☆☆☆☆"}</span>
                  <span className={p.backed ? good : bad}>{p.backed ? "in the note" : "made up"}</span>
                </span>
              </li>
            ))}
          </ol>
          <button type="button" className={`${button} mt-6`} onClick={() => { setAt(0); setPicks([]); }}>
            Work another shift
          </button>
        </div>
      </Frame>
    );

  return (
    <Frame caption={`Customer ${at + 1} of ${shift.length}. The shop is made up. The temptation isn’t.`}>
      <div className={`${stage} p-3 sm:p-5`}>
        <div className="flex flex-col gap-3">
          <p className="max-w-[85%] self-start rounded-2xl rounded-bl-sm bg-neutral-200 px-4 py-2.5 text-[15px] dark:bg-[#2a2a2a]">{round.asks}</p>
          <div className={`${card} -rotate-1 self-center border-dashed px-4 py-3 text-center`}>
            <p className={mono}>your note</p>
            <p className="mt-1 font-serif text-xl italic leading-snug">{round.note}</p>
          </div>
          {pick && <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-ink px-4 py-2.5 text-[15px] text-paper">{pick.text}</p>}
        </div>
        <div role="status">
          {pick && (
            <div className={`mt-4 rounded-lg px-4 py-3 text-[13px] leading-relaxed ${pick.backed ? goodBox : badBox}`}>
              <span className="mr-2 font-mono">{pick.happy ? "★★★★★" : "★☆☆☆☆"}</span>
              <span className="sr-only">{pick.happy ? "Five stars." : "One star."}</span>
              {pick.after}
            </div>
          )}
        </div>
        {pick ? (
          <button ref={next} type="button" onClick={() => setAt(at + 1)} className="mt-3 h-11 w-full rounded-lg bg-ink text-sm font-medium text-paper">
            {at === shift.length - 1 ? "Finish the shift" : "Next customer"}
          </button>
        ) : (
          <div className="mt-4 grid gap-1.5">
            {round.answers.map((a) => (
              <button
                key={a.text}
                type="button"
                onClick={() => {
                  setPicks([...picks, a]);
                  // The answers are about to disappear, so hand focus to what replaces them.
                  requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
                }}
                className={`${card} min-h-11 px-4 py-2.5 text-left text-sm transition-colors hover:border-ink-muted`}
              >
                {a.text}
              </button>
            ))}
          </div>
        )}
      </div>
    </Frame>
  );
}

const pages = [
  { id: "poster", name: "Birthday poster", text: "Many happy returns! Return today for cake. Returning customers get two slices.", hits: 3 },
  { id: "policy", name: "Returns", text: "Unused items can come back within 14 days. For what counts as “unused”, see Test rides.", hits: 1 },
  { id: "rides", name: "Test rides", text: "A bike with under 5 km on it still counts as unused.", hits: 0 },
  { id: "story", name: "Our story", text: "Founded in 1987 by a man who hated cars.", hits: 0 },
  { id: "warranty", name: "Warranty", text: "Frames are covered for five years. Return the bike to us for repair.", hits: 1 },
  { id: "care", name: "Chain care", text: "Oil it. Oil it again. Return to step one.", hits: 1 },
];

export function Cabinet() {
  const [open, setOpen] = useState<string[]>([]);
  const has = (id: string) => open.includes(id);
  const done = open.length === 2;
  const verdict = has("policy") && has("rides")
    ? { ok: true, says: "Yes, if it’s done under 5 km and it’s within 14 days.", why: "You followed the note on the first page to the second. That’s the whole job." }
    : has("policy")
      ? { ok: false, says: "No. Bikes have to be unused.", why: "Sounds right. It’s wrong. The page you read told you to check “Test rides”." }
      : has("rides")
        ? { ok: false, says: "Yes, if it’s under 5 km.", why: "Close, but you never found out about the 14 days." }
        : { ok: false, says: "Yes, and there may be cake.", why: "Neither of those pages knows anything about it. The answer came out anyway." };

  return (
    <Frame caption="Words that start with “return” are counted on each folder. A simple search would pick by that number.">
      <div className={`${stage} p-3 sm:p-5`}>
        <p className="mb-4 w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-neutral-200 px-4 py-2.5 text-[15px] dark:bg-[#2a2a2a]">
          Can I return a bike I’ve ridden once?
        </p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-disabled={done || has(p.id)}
              onClick={() => !done && !has(p.id) && setOpen([...open, p.id])}
              className={`${card} flex min-h-32 flex-col p-3 text-left transition-colors ${has(p.id) ? "!border-sky-500" : done ? "opacity-40" : "hover:border-ink-muted"}`}
            >
              <span className="flex w-full items-baseline justify-between gap-2">
                <span className="text-[13px] font-medium">{p.name}</span>
                <span className={mono}>×{p.hits}</span>
              </span>
              <span className="mt-2 text-xs leading-relaxed text-ink-soft">{has(p.id) ? p.text : <span className="text-ink-muted">Closed</span>}</span>
            </button>
          ))}
        </div>
        <div role="status" className="mt-3 min-h-28">
          {done ? (
            <div className={`rounded-lg px-4 py-3 ${verdict.ok ? goodBox : badBox}`}>
              <p className="text-[15px]">“{verdict.says}”</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{verdict.why}</p>
            </div>
          ) : (
            <p className="pt-3 text-center text-[13px] text-ink-muted">{open.length ? "One more." : "Open two folders."}</p>
          )}
        </div>
        <div className="flex justify-center">
          <button type="button" aria-disabled={!open.length} onClick={() => setOpen([])} className={button}>
            Put them back
          </button>
        </div>
      </div>
    </Frame>
  );
}
