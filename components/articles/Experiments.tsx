"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, RotateCcw } from "lucide-react";

const mono = "font-mono text-[11px] uppercase tracking-widest text-ink-muted";
const choice =
  "rounded-full border border-rule px-3 py-2 text-sm hover:border-ink-muted aria-pressed:bg-ink aria-pressed:text-paper";
const accent = "bg-vermilion/15 text-ink border border-vermilion/60";

function Figure({ title, children, caption }: { title: string; children: ReactNode; caption: ReactNode }) {
  return (
    <figure className="my-9 overflow-hidden rounded-md border border-rule bg-ochre/25">
      <div className="p-4 sm:p-7">
        <p className={mono}>{title}</p>
        <div className="mt-6">{children}</div>
      </div>
      <figcaption
        aria-live="polite"
        className="border-t border-rule bg-paper px-4 py-4 text-sm leading-relaxed text-ink-soft sm:px-7"
      >
        {caption}
      </figcaption>
    </figure>
  );
}

function time(minutes: number) {
  return `${10 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export function Schedule() {
  const [start, setStart] = useState(30);
  const [buffer, setBuffer] = useState(false);
  const end = buffer ? 55 : 40;
  const overlap = Math.max(0, Math.min(end, start + 30) - start);
  return (
    <Figure
      title="01 / Vehicle 7 · example schedule"
      caption={
        overlap
          ? `Conflict. The two reservations overlap for ${overlap} minutes. The earliest available start is ${time(end)}.`
          : `Available. The car is free at ${time(end)}. The second trip starts ${start === end ? "exactly then" : start - end + " minutes later"}.`
      }
    >
      <div className="relative flex justify-between font-mono text-xs text-ink-muted" aria-hidden="true">
        <span>10:00</span>
        <span className="absolute left-1/3 -translate-x-1/2">10:30</span>
        <span className="absolute left-2/3 -translate-x-1/2">11:00</span>
        <span>11:30</span>
      </div>
      <div
        className="relative mt-2 space-y-2 border-x border-rule bg-paper py-3 text-center text-xs sm:text-sm"
        aria-hidden="true"
      >
        {[1, 2].map((n) => (
          <div
            key={n}
            className="absolute inset-y-0 m-0 border-l border-dashed border-rule"
            style={{ left: `${(n * 100) / 3}%` }}
          />
        ))}
        <div className="relative flex h-10">
          <span className="grid w-[44.444%] place-items-center rounded bg-ink text-paper">Station</span>
          {buffer && <span className="grid w-1/6 place-items-center bg-ochre font-mono text-xs">+15</span>}
        </div>
        <div
          className={`relative grid h-10 w-1/3 place-items-center rounded ${overlap ? accent : "bg-ink text-paper"}`}
          style={{ left: `${(100 * start) / 90}%` }}
        >
          Airport
        </div>
      </div>
      <label className="mt-6 flex justify-between gap-2 text-sm" htmlFor="pickup">
        Airport pickup{" "}
        <span className="font-mono">
          {time(start)} – {time(start + 30)}
        </span>
      </label>
      <input
        id="pickup"
        className="mt-2 w-full cursor-pointer accent-vermilion"
        type="range"
        min={0}
        max={60}
        step={5}
        value={start}
        aria-valuetext={time(start)}
        onChange={(e) => setStart(e.target.valueAsNumber)}
      />
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={buffer}
          onChange={(e) => setBuffer(e.target.checked)}
          className="size-4 accent-vermilion"
        />
        Allow 15 minutes between trips
      </label>
    </Figure>
  );
}

const files = [
  ["csv.ts", "exportReport(rows) → saveAsCSV(rows)"],
  ["Toolbar.tsx", "canExport(user, report) && <ExportButton />"],
  ["policy.ts", 'user.role === "editor" && report.published'],
];
const answers = [
  "The report is saved as CSV. I can’t tell who sees the button.",
  "The toolbar delegates visibility to canExport. I need the policy definition to know who passes.",
  "Editors see the button for published reports. Access to the API is still unknown.",
];

export function Retrieval() {
  const [count, setCount] = useState(1);
  return (
    <Figure
      title="01 / Evidence available to the model"
      caption={
        <>
          <strong>Supported answer</strong> · {answers[count - 1]}
        </>
      }
    >
      <p className="font-serif text-3xl">Who can export a report?</p>
      <div className="my-5 flex flex-wrap gap-2" role="group" aria-label="Number of source files">
        {[1, 2, 3].map((n) => (
          <button key={n} className={choice} aria-pressed={count === n} onClick={() => setCount(n)}>
            {n} {n === 1 ? "file" : "files"}
          </button>
        ))}
      </div>
      <ol className="space-y-2">
        {files.map(([file, excerpt], i) => (
          <li
            key={file}
            className={`rounded border p-3 text-sm ${i < count ? "border-rule bg-paper" : "border-dashed border-rule text-ink-muted"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">{file}</span>
              <span className={mono}>{i < count ? "Included" : "Omitted"}</span>
            </div>
            {i < count && <code className="mt-2 block break-words text-xs leading-relaxed">{excerpt}</code>}
          </li>
        ))}
      </ol>
    </Figure>
  );
}

export function Retry() {
  const [lostReply, setLostReply] = useState(true);
  const steps = [
    [lostReply ? "Book · K1" : "Request lost", lostReply ? "Save ride 42" : "Nothing saved"],
    ["Timeout", lostReply ? "Reply lost" : "No reply"],
    ["Retry · K1", lostReply ? "Find ride 42" : "Save ride 42"],
    ["Show ride 42", "Return ride 42"],
  ];
  return (
    <Figure
      title="01 / One booking · two possible histories"
      caption={
        lostReply
          ? "The first request arrived. Retrying with the original key retrieves the existing ride."
          : "The first request never arrived. The retry creates the ride. The rider sees one request awaiting approval either way."
      }
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {[true, false].map((b) => (
          <button
            className={choice}
            key={String(b)}
            aria-pressed={lostReply === b}
            onClick={() => setLostReply(b)}
          >
            {b ? "Lose reply" : "Lose request"}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[1fr_15%_1fr] items-center gap-x-1 text-center">
        <div className="rounded bg-ink py-3 text-sm text-paper">Phone</div>
        <div />
        <div className="rounded bg-ink py-3 text-sm text-paper">Server</div>
        {steps.map(([left, right], i) => {
          const lost = i === (lostReply ? 1 : 0);
          return (
            <div
              key={left}
              className="col-span-3 grid grid-cols-subgrid items-center border-b border-rule py-4 text-xs sm:text-sm"
            >
              <span>{left}</span>
              {lost ? (
                <span className="text-xl text-vermilion" aria-label="Lost">
                  ×
                </span>
              ) : (
                <ArrowRight
                  size={18}
                  aria-label={i % 2 ? "to phone" : "to server"}
                  className={`mx-auto ${i % 2 ? "rotate-180" : ""}`}
                />
              )}
              <span>{right}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-ink-muted">
        K1 is the same request key on both attempts. Ride 42 is an example.
      </p>
    </Figure>
  );
}

export function Jobs() {
  const [seconds, setSeconds] = useState(4);
  return (
    <Figure
      title="01 / Two paths · illustrative timings"
      caption={`Waiting for research would take ${(seconds + 0.3).toFixed(1)} seconds. With a separate job, the visitor gets a receipt after 0.3 seconds in this example. These are sample timings, not production measurements.`}
    >
      <div className="mx-auto w-fit rounded bg-ink px-5 py-3 text-center text-sm text-paper">
        Save brief · 0.3 s
      </div>
      <div aria-hidden="true" className="mx-auto h-5 w-0 border-l border-ink-muted" />
      <div
        aria-hidden="true"
        className="relative mx-auto flex h-6 w-1/2 justify-between border-t border-ink-muted text-ink-muted"
      >
        <ArrowDown className="relative -left-3 -top-1" />
        <ArrowDown className="relative -right-3 -top-1" />
      </div>
      <div className="grid grid-cols-2 gap-2 text-center text-sm">
        <div className={`rounded px-1 py-4 ${accent}`}>
          Show receipt<span className="mt-2 block font-mono text-xs">0.3 s</span>
        </div>
        <div className="rounded border border-rule bg-paper px-1 py-4">
          Run research<span className="mt-2 block font-mono text-xs">+{seconds} s</span>
        </div>
      </div>
      <label htmlFor="delay" className="mt-6 flex justify-between text-sm">
        Research delay <span>{seconds} s</span>
      </label>
      <input
        id="delay"
        type="range"
        className="mt-2 w-full accent-vermilion"
        min={1}
        max={20}
        value={seconds}
        onChange={(e) => setSeconds(e.target.valueAsNumber)}
      />
    </Figure>
  );
}

export function Terminal() {
  const [line, setLine] = useState("");
  const [reply, setReply] = useState("Try help to see the available commands.");
  const [solved, setSolved] = useState(false);
  function run(raw: string) {
    const [verb, ...words] = raw.trim().split(/\s+/);
    const guess = words.join(" ").toLowerCase();
    const action = verb.toLowerCase();
    if (action === "help") setReply("hint → get a clue · solve <word> → submit a guess");
    else if (action === "hint") setReply("Read the first letter of each line, from top to bottom.");
    else if (action !== "solve") setReply("Unknown command. Try help, hint or solve <word>.");
    else if (!guess) setReply("I need a word after solve. Try solve blue.");
    else if (guess !== "code") setReply("That guess doesn’t fit. The answer has four letters. Try hint.");
    else {
      setSolved(true);
      setReply("Correct! C · O · D · E. You found the hidden word.");
    }
    setLine("");
  }
  return (
    <Figure
      title="01 / Try a miniature terminal"
      caption={
        solved
          ? "Solved. Reset the puzzle to try the error paths."
          : "The prompt accepts only the demo commands. No input leaves this page."
      }
    >
      <div className="rounded bg-[#151813] p-4 font-mono text-xs leading-6 text-[#e7eddc] sm:p-6 sm:text-sm">
        <p className="mb-4 text-[#b0dda1]">Find the hidden word.</p>
        <p>
          Check the signs.
          <br />
          Open the gate.
          <br />
          Descend the stairs.
          <br />
          Enter the hall.
        </p>
        <p className="my-5 min-h-12 text-[#b0dda1]" role="status">
          {reply}
        </p>
        {!solved && (
          <form
            className="flex items-center gap-2 border-t border-white/20 pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              run(line);
            }}
          >
            <span aria-hidden="true">&gt;</span>
            <input
              aria-label="Terminal command"
              className="min-w-0 flex-1 text-base"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={100}
              value={line}
              onChange={(e) => setLine(e.target.value)}
            />
            <button className="rounded border border-white/40 px-3 py-1">Run</button>
          </form>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {solved ? (
          <button
            className={choice}
            onClick={() => {
              setSolved(false);
              setReply("Try help to see the available commands.");
            }}
          >
            <RotateCcw className="mr-2 inline" size={14} />
            Reset
          </button>
        ) : (
          ["help", "hint", "solve blue"].map((cmd) => (
            <button key={cmd} onClick={() => run(cmd)} className={choice}>
              {cmd}
            </button>
          ))
        )}
      </div>
    </Figure>
  );
}

export function Viewport() {
  const [offset, setOffset] = useState(220);
  const remaining = 560 - offset;
  return (
    <Figure
      title="02 / A window onto a 960 px track"
      caption={`Left fade ${offset ? "on" : "off"} · Right fade ${remaining ? "on" : "off"}. The visible window is always 400 px wide.`}
    >
      <div className="relative flex h-24 rounded-sm border border-rule bg-paper">
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="grid grow place-items-center border-r border-rule font-mono text-xs text-ink-muted last:border-0"
          >
            {i + 1}
          </div>
        ))}
        <div
          className="absolute inset-y-0 w-[41.6667%] border-2 border-vermilion bg-vermilion/10"
          style={{ left: `${(offset / 960) * 100}%` }}
        />
      </div>
      <div className="mt-3 flex justify-between gap-2 font-mono text-xs">
        <span>{offset} px left</span>
        <span>{remaining} px right</span>
      </div>
      <label className="mt-6 block text-sm" htmlFor="offset">
        Scroll offset
      </label>
      <input
        id="offset"
        type="range"
        min={0}
        max={560}
        step={10}
        className="mt-2 w-full accent-vermilion"
        value={offset}
        onChange={(e) => setOffset(e.target.valueAsNumber)}
      />
    </Figure>
  );
}
