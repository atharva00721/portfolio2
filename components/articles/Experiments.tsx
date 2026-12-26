"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Choice, Compare, Slider, Toggle, bad, badBox, button, card, good, goodBox, mono } from "./Demo";

function time(minutes: number) {
  return `${10 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export function Schedule() {
  const [start, setStart] = useState(30);
  const [buffer, setBuffer] = useState(false);
  const [guides, setGuides] = useState(true);
  const end = buffer ? 55 : 40;
  const overlap = Math.max(0, Math.min(end, start + 30) - start);
  const at = (minutes: number) => `${(100 * minutes) / 90}%`;
  const line = "absolute inset-y-0 border-l";

  const timeline = (saved: boolean) => (
    <div className={`${card} px-3 py-3`} aria-hidden="true">
      <div className={`${mono} relative h-4 text-[10px]`}>
        {[0, 30, 60, 90].map((m) => (
          <span key={m} className={`absolute ${m === 0 ? "" : m === 90 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: at(m) }}>
            {time(m)}
          </span>
        ))}
      </div>
      <div className="relative mt-2 h-24">
        {guides && [end, start].map((m, i) => <span key={i} className={`${line} border-dashed border-sky-400/70`} style={{ left: at(m) }} />)}
        <span className="absolute top-1 grid h-9 place-items-center rounded-md bg-neutral-200 text-[11px] dark:bg-white/10" style={{ width: at(40) }}>
          Station
        </span>
        {buffer && (
          <span className="absolute top-1 grid h-9 place-items-center border border-dashed border-neutral-400 font-mono text-[9px]" style={{ left: at(40), width: at(15) }}>
            +15
          </span>
        )}
        <span
          className={`absolute bottom-1 grid h-9 place-items-center rounded-md text-[11px] transition-[left] duration-200 ${!saved ? "border border-dashed border-neutral-400 text-ink-muted" : overlap ? badBox : goodBox}`}
          style={{ left: at(start), width: at(30) }}
        >
          Airport
        </span>
        {saved && overlap > 0 && <span className="absolute inset-y-0 bg-pink-500/20" style={{ left: at(start), width: at(overlap) }} />}
      </div>
    </div>
  );

  return (
    <Compare
      caption="Two trips can start at different times and still need the car at once."
      wrong={{
        setting: "check: pickup times",
        body: timeline(start !== 0),
        note:
          start === 0
            ? "Refused. Both start at 10:00."
            : overlap
              ? `Saved, with a ${overlap} minute clash.`
              : "Saved. No clash this time.",
      }}
      right={{
        setting: "check: whole trips",
        body: timeline(overlap === 0),
        note: overlap ? `Refused. The car isn’t free until ${time(end)}.` : `Saved. The car is free by ${time(end)}.`,
      }}
      controls={
        <>
          <Slider label="Airport pickup" shown={`${time(start)} – ${time(start + 30)}`} min={0} max={60} step={5} value={start} onChange={(e) => setStart(e.target.valueAsNumber)} />
          <div className="mt-3 flex flex-wrap justify-between gap-3">
            <Toggle label="Keep 15 min between trips" checked={buffer} onChange={setBuffer} />
            <Toggle label="Show guides" checked={guides} onChange={setGuides} />
          </div>
        </>
      }
    />
  );
}

export function Retry() {
  const [lost, setLost] = useState<"reply" | "request">("reply");
  const reply = lost === "reply";

  const history = (same: boolean) => {
    const rides = reply && !same ? [42, 43] : [42];
    const rows: [string, string, boolean][] = [
      ["Book K1", reply ? "saves 42" : "lost", !reply],
      ["Times out", reply ? "reply lost" : "silent", reply],
      [`Retry ${same ? "K1" : "K2"}`, reply ? (same ? "finds 42" : "saves 43") : "saves 42", false],
    ];
    return (
      <>
        <ol className={`${card} px-3 font-mono text-[11px]`}>
          {rows.map(([phone, server, isLost], i) => (
            <li key={phone} className={`flex items-center gap-2 py-2.5 ${i ? "border-t" : ""}`}>
              <span>{phone}</span>
              <span aria-hidden="true" className={`flex-1 border-t border-dashed ${isLost ? "border-pink-500" : "border-neutral-300 dark:border-white/20"}`} />
              <span className={isLost ? bad : ""}>{server}</span>
            </li>
          ))}
        </ol>
        <p className={`${mono} mb-1.5 mt-3`}>dispatcher’s queue</p>
        <ul className="grid grid-cols-2 gap-1.5">
          {rides.map((ride, i) => (
            <li key={ride} className={`rounded-lg px-2.5 py-2 text-xs ${i ? badBox : same ? goodBox : card}`}>
              Ride {ride}
            </li>
          ))}
        </ul>
      </>
    );
  };

  return (
    <Compare
      caption="The same silence on the phone. Only a repeated key lets the server tell a retry from a new ride. Keys and ride numbers are examples."
      wrong={{
        setting: "retry: new key",
        body: history(false),
        note: reply ? "Two rides for one rider." : "One ride, but only because the first request never arrived.",
      }}
      right={{ setting: "retry: same key", body: history(true), note: "One ride, wherever the connection drops." }}
      controls={
        <Choice
          label="Connection drops on the"
          value={lost}
          onChange={setLost}
          options={[
            { value: "request", label: "Request" },
            { value: "reply", label: "Reply" },
          ]}
        />
      }
    />
  );
}

// Fictional repository. The answers are written by hand, not generated.
const files = [
  ["csv.ts", "exportReport(rows) → saveAsCSV(rows)"],
  ["Toolbar.tsx", "canExport(user, report) && <ExportButton />"],
  ["policy.ts", 'user.role === "editor" && report.published'],
];
const answers = [
  ["Anyone with a report can export it. The function turns its rows into a CSV.", "The report is saved as CSV. I can’t tell who sees the button."],
  ["canExport guards the button, so only admins get it.", "The toolbar asks canExport. I need its definition to know who passes."],
  ["Only editors can download this data.", "Editors see the button on published reports. I haven’t seen what the API allows."],
];

export function Retrieval() {
  const [count, setCount] = useState<"1" | "2" | "3">("1");
  const n = Number(count);
  const said = (i: number) => (
    <>
      <p className={`${mono} mb-2`}>Who can export a report?</p>
      <p aria-live="polite" className={`rounded-lg p-3 text-[13px] leading-relaxed ${i ? goodBox : badBox}`}>
        {answers[n - 1][i]}
      </p>
    </>
  );
  return (
    <Compare
      caption="Both answers read well. Only one stops where the files stop. The repository and answers are made up."
      wrong={{ setting: "answer: sounds sure", body: said(0), note: "Says more than the files show." }}
      right={{ setting: "answer: stays with files", body: said(1), note: "Says what is still missing." }}
      controls={
        <>
          <Choice
            label="Files the model gets"
            value={count}
            onChange={setCount}
            options={[
              { value: "1", label: "1" },
              { value: "2", label: "2" },
              { value: "3", label: "3" },
            ]}
          />
          <ol className="mt-3 space-y-1.5">
            {files.map(([file, excerpt], i) => (
              <li key={file} className={`flex flex-wrap items-baseline gap-x-3 px-3 py-2 ${i < n ? card : "rounded-lg border border-dashed text-ink-muted"}`}>
                <span className="text-xs font-medium">{file}</span>
                <code className={`${mono} min-w-0 break-words`}>{i < n ? excerpt : "not retrieved"}</code>
              </li>
            ))}
          </ol>
        </>
      }
    />
  );
}

export function Jobs() {
  const [seconds, setSeconds] = useState(6);
  const width = (s: number) => `${(100 * s) / 20.3}%`;
  const timeline = (queued: boolean) => {
    const receipt = queued ? 0.3 : seconds + 0.3;
    return (
      <div className={`${card} p-3`}>
        <p className={mono}>receipt after</p>
        <p className={`font-mono text-2xl tabular-nums ${queued ? good : bad}`}>{receipt.toFixed(1)} s</p>
        <div className="relative mt-3 h-7 overflow-hidden rounded-md bg-neutral-100 dark:bg-white/5" aria-hidden="true">
          <span className="absolute inset-y-0 left-0 bg-sky-400" style={{ width: width(0.3) }} />
          <span
            className={`absolute inset-y-0 transition-[width] duration-200 ${queued ? "border border-dashed border-neutral-400" : "bg-pink-500/25"}`}
            style={{ left: width(0.3), width: width(seconds) }}
          />
          <span
            className={`absolute inset-y-0 w-0.5 transition-[left] duration-200 ${queued ? "bg-sky-500" : "bg-pink-500"}`}
            style={{ left: `min(${width(receipt)}, 100% - 2px)` }}
          />
        </div>
        <p className={`${mono} mt-2 text-[10px]`}>{queued ? "save → receipt ⇢ research" : "save → research → receipt"}</p>
      </div>
    );
  };
  return (
    <Compare
      caption="The visitor is waiting for proof the brief was saved, not for the research. Timings are made up."
      wrong={{ setting: "research: in the request", body: timeline(false), note: "The visitor waits while research runs." }}
      right={{ setting: "research: as a job", body: timeline(true), note: "The visitor can leave. Research carries on." }}
      controls={<Slider label="Research takes" shown={`${seconds} s`} min={1} max={20} value={seconds} onChange={(e) => setSeconds(e.target.valueAsNumber)} />}
    />
  );
}

function answer(raw: string, fitted: boolean): { reply: string; tone?: "good" | "bad" } {
  const [verb, ...words] = raw.trim().split(/\s+/);
  const action = verb.toLowerCase();
  const guess = words.join(" ").toLowerCase();
  if (action === "help") return { reply: "hint: get a clue. solve <word>: submit a guess." };
  if (action === "hint") return { reply: "Read the first letter of each line, top to bottom." };
  if (action === "solve" && guess === "code") return { reply: "Correct. You found the hidden word.", tone: "good" };
  if (!fitted) return { reply: "Incorrect.", tone: "bad" };
  if (action !== "solve") return { reply: "I don’t know that command. Try help, hint or solve <word>." };
  if (!guess) return { reply: "solve needs a word, like: solve blue" };
  return { reply: "Not that word. It has four letters. Try hint." };
}

function History({ commands, fitted }: { commands: string[]; fitted: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  useEffect(() => {
    if (!commands.length) pinned.current = true;
    if (pinned.current && box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [commands]);
  return (
    <div
      ref={box}
      role="log"
      aria-live={fitted ? "polite" : "off"}
      aria-label={fitted ? "History with fitted replies" : "History with one error"}
      tabIndex={0}
      onScroll={(e) => {
        const el = e.currentTarget;
        pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
      }}
      className={`${card} h-56 overflow-y-auto p-3 font-mono text-[11px] leading-5`}
    >
      <p>
        Check the signs.
        <br />
        Open the gate.
        <br />
        Descend the stairs.
        <br />
        Enter the hall.
      </p>
      {commands.map((command, i) => {
        const { reply, tone } = answer(command, fitted);
        return (
          <div key={i} className="mt-2">
            <p className="break-all">$ {command}</p>
            <p className={tone === "good" ? good : tone === "bad" ? bad : "text-ink-muted"}>{reply}</p>
          </div>
        );
      })}
    </div>
  );
}

export function Terminal() {
  const [line, setLine] = useState("");
  const [commands, setCommands] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const run = (raw: string) => {
    if (!raw.trim()) return;
    setCommands((c) => [...c, raw.trim()]);
    setLine("");
  };

  return (
    <Compare
      caption="Find the hidden word. Every command goes to both terminals, so try the answer without “solve”."
      wrong={{ setting: "errors: one for all", body: <History commands={commands} fitted={false} />, note: "A right word typed wrong is just “Incorrect.”" }}
      right={{ setting: "errors: fitted", body: <History commands={commands} fitted />, note: "Each mistake gets a next move." }}
      controls={
        <>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(line);
              input.current?.focus();
            }}
          >
            <input
              ref={input}
              aria-label="Terminal command"
              placeholder="type a command"
              className={`${card} min-w-0 flex-1 px-3 font-mono text-base sm:text-xs`}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={60}
              value={line}
              onChange={(e) => setLine(e.target.value)}
            />
            <button className={button}>Run</button>
          </form>
          <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono">
            {["help", "hint", "code", "solve", "solve blue"].map((cmd) => (
              <button type="button" key={cmd} className={button} onClick={() => run(cmd)}>
                {cmd}
              </button>
            ))}
            {commands.length > 0 && (
              <button type="button" className={`${button} ml-auto`} onClick={() => { setCommands([]); input.current?.focus(); }}>
                Clear
              </button>
            )}
          </div>
        </>
      }
    />
  );
}

const screens = ["Pickup", "Drop", "Time", "Bags", "Driver", "Car", "Receipt"];

function Strip({
  ref,
  onScroll,
  left,
  right,
  label,
}: {
  ref: React.Ref<HTMLDivElement>;
  onScroll: (at: number) => void;
  left: boolean;
  right: boolean;
  label: string;
}) {
  const fade = "pointer-events-none absolute inset-y-0 w-14 from-[#f7f7f7] to-transparent transition-opacity duration-300 dark:from-[#101010]";
  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={(e) => onScroll(e.currentTarget.scrollLeft)}
        tabIndex={0}
        role="region"
        aria-label={label}
        className="flex gap-2 overflow-x-auto rounded-lg [scrollbar-width:none]"
      >
        {screens.map((name) => (
          <div key={name} className={`${card} h-36 w-20 shrink-0 p-2`}>
            <span className="block h-1.5 w-7 rounded bg-neutral-200 dark:bg-white/10" />
            <span className="mt-2.5 block h-16 rounded-md bg-neutral-200 dark:bg-white/10" />
            <span className="mt-2.5 block text-xs">{name}</span>
          </div>
        ))}
      </div>
      <span aria-hidden="true" className={`${fade} left-0 bg-linear-to-r ${left ? "opacity-100" : "opacity-0"}`} />
      <span aria-hidden="true" className={`${fade} right-0 bg-linear-to-l ${right ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}

export function Viewport() {
  const [at, setAt] = useState({ offset: 0, max: 0 });
  const first = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    const el = second.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const offset = Math.min(max, Math.round(el.scrollLeft));
    setAt((p) => (p.offset === offset && p.max === max ? p : { offset, max }));
  }, []);

  useEffect(() => {
    if (!second.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(second.current);
    return () => observer.disconnect();
  }, [measure]);

  // Keep the two strips at the same position, whichever one moved.
  const sync = (offset: number) => {
    for (const el of [first.current, second.current]) {
      if (el && Math.abs(el.scrollLeft - offset) > 1) el.scrollLeft = offset;
    }
    measure();
  };

  const left = at.offset > 1;
  const right = at.max - at.offset > 1;
  const nudge = (direction: 1 | -1) => sync(Math.max(0, Math.min(at.max, at.offset + direction * 88)));

  return (
    <Compare
      caption="A fade says there is more this way. Scroll to either end and see which row still tells the truth."
      wrong={{
        setting: "fades: always on",
        body: <Strip ref={first} onScroll={sync} left right label="Screens with fades always on" />,
        note: !left ? "Nothing to the left, yet it fades." : !right ? "Nothing to the right, yet it fades." : "Looks fine, until an end.",
      }}
      right={{
        setting: "fades: follow scroll",
        body: <Strip ref={second} onScroll={sync} left={left} right={right} label="Screens with fades that follow scroll" />,
        note: !left ? "Start of the row, so no left fade." : !right ? "End of the row, so no right fade." : "More both ways, so both fade.",
      }}
      controls={
        <div className="flex items-end gap-2">
          <button type="button" className={button} aria-label="Scroll back" aria-disabled={!left} onClick={() => left && nudge(-1)}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <Slider label="Scroll offset" shown={`${at.offset} px`} min={0} max={at.max} value={at.offset} onChange={(e) => sync(e.target.valueAsNumber)} />
          <button type="button" className={button} aria-label="Scroll forward" aria-disabled={!right} onClick={() => right && nudge(1)}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      }
    />
  );
}
