"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { Choice, Frame, Slider, Toggle, bad, badBox, card, goodBox, mono, stage } from "./Demo";

// How each thing works, drawn in boxes and arrows. Plain HTML, so it stacks on a phone.

type Tone = "plain" | "good" | "bad" | "off";
const tones: Record<Tone, string> = {
  plain: card,
  good: `${goodBox} rounded-lg`,
  bad: `${badBox} rounded-lg`,
  off: "rounded-lg border border-dashed border-neutral-300 text-ink-muted dark:border-white/15",
};

function Node({ tone = "plain", title, children }: { tone?: Tone; title: string; children?: ReactNode }) {
  return (
    <div className={`${tones[tone]} px-3.5 py-2.5 transition-colors duration-300`}>
      <p className="text-[13px] font-semibold leading-snug sm:text-sm">{title}</p>
      {children && <p className="mt-0.5 text-[12px] leading-snug text-ink-soft sm:text-[13px]">{children}</p>}
    </div>
  );
}

function Down({ label }: { label?: string }) {
  return (
    <div className="flex min-h-9 items-center justify-center gap-2 py-1">
      <ArrowDown size={14} aria-hidden="true" className="text-ink-muted" />
      {label && <span className={mono}>{label}</span>}
    </div>
  );
}

const canvas = `${stage} p-3 sm:p-5`;
const controls = `${stage} px-4 py-3`;
const result = "text-balance text-center text-sm font-medium leading-snug";

/** Where the yes actually happens: between the model asking and anything running. */
export function PauseDiagram() {
  const [yes, setYes] = useState(false);
  return (
    <Frame caption="The model only asks. The program around it decides whether anything runs.">
      <div className={canvas}>
        <Node title="1. The model asks for a tool">
          <code className="font-mono">send_message(to: &quot;#general&quot;, text: &quot;Off sick today…&quot;)</code>
        </Node>
        <Down />
        <Node title="2. The program checks the tool">Sending can’t be taken back, so this one needs a person.</Node>
        <Down />
        <Node tone={yes ? "plain" : "good"} title="3. The run is saved and stops">
          The exact name and inputs are written down. Nothing has been sent.
        </Node>
        <Down label={yes ? "you said yes" : "waiting for you"} />
        <Node tone={yes ? "good" : "off"} title="4. That saved call runs">
          {yes ? "Sent to #general, with the inputs you were shown." : "Not yet."}
        </Node>
      </div>
      <div className={`${controls} flex justify-center`}>
        <Toggle label="Say yes" checked={yes} onChange={setYes} />
      </div>
    </Frame>
  );
}

const JOBS = [
  { name: "Note in your calendar", undo: true, others: false },
  { name: "Move the 10am", undo: true, others: true },
  { name: "Give up your lunch booking", undo: false, others: false },
  { name: "Message Priya", undo: false, others: true },
  { name: "Post in #general", undo: false, others: true, wide: true },
];

/** Which steps deserve a question, sorted by what happens if they are wrong. */
export function RiskDiagram() {
  const [mode, setMode] = useState<"all" | "risk">("all");
  const asks = (job: (typeof JOBS)[number]) => mode === "all" || !job.undo;
  const count = JOBS.filter(asks).length;
  const cell = (undo: boolean, others: boolean) => (
    <div className="min-h-24 space-y-1.5 rounded-lg border border-neutral-200 p-1.5 dark:border-white/10">
      {JOBS.filter((job) => job.undo === undo && job.others === others).map((job) => (
        <Node key={job.name} tone={asks(job) ? (job.wide ? "bad" : "plain") : "good"} title={job.name}>
          {asks(job) ? (job.wide ? "asks, shows 212 people" : "asks you") : job.others ? "does it, tells you" : "just does it"}
        </Node>
      ))}
    </div>
  );
  return (
    <Frame caption="Undo decides whether to ask. Who else sees it decides how much to say.">
      <div className={canvas}>
        <div className="grid grid-cols-[1.25rem_1fr_1fr] gap-1.5">
          <span />
          <p className={`${mono} text-center`}>only you</p>
          <p className={`${mono} text-center`}>other people</p>
          <p className={`${mono} rotate-180 text-center [writing-mode:vertical-rl]`}>undo</p>
          {cell(true, false)}
          {cell(true, true)}
          <p className={`${mono} rotate-180 text-center [writing-mode:vertical-rl]`}>no undo</p>
          {cell(false, false)}
          {cell(false, true)}
        </div>
      </div>
      <div className={`${controls} space-y-2`}>
        <Choice label="Questions" value={mode} onChange={setMode} options={[{ value: "all", label: "Ask every time" }, { value: "risk", label: "Ask by risk" }]} />
        <p role="status" className={result}>{count === JOBS.length ? "Five questions. The one that matters looks like the rest." : "Three questions, all about things you can’t take back."}</p>
      </div>
    </Frame>
  );
}

/** A yes tied to the job, against a yes tied to the exact calls that were shown. */
export function BindDiagram() {
  const [tied, setTied] = useState<"job" | "call">("job");
  const job = tied === "job";
  return (
    <Frame caption="The same two calls. Only what the yes is attached to changes.">
      <div className={canvas}>
        <Node title="Card shown">Tell Priya</Node>
        <Down label={job ? "yes to: calling in sick" : "yes to: message Priya, these words"} />
        <Node tone="good" title="message(Priya)">Runs.</Node>
        <Down label="the plan grows" />
        <Node tone={job ? "bad" : "off"} title="post(#general)">
          {job ? "Runs too. It is part of calling in sick." : "Stops. No yes matches it, so it gets its own card."}
        </Node>
      </div>
      <div className={controls}>
        <Choice label="The yes is tied to" value={tied} onChange={setTied} options={[{ value: "job", label: "The job" }, { value: "call", label: "The exact call" }]} />
      </div>
    </Frame>
  );
}

type Rule = "all" | "pause" | "both";
const EVENTS = ["Parcel on the step", "It’s raining", "Sam cancelled"];

/** Two separate questions, in order: is it worth saying, and is this a good moment. */
export function PipelineDiagram() {
  const [rule, setRule] = useState<Rule>("all");
  const gate = rule === "both";
  const waits = rule !== "all";
  return (
    <Frame caption="Sorting comes first. Timing only applies to what survives it.">
      <div className={canvas}>
        <Node title="Something changes">
          {EVENTS.join(" · ")}
        </Node>
        <Down />
        <Node tone={gate ? "good" : "off"} title="Worth saying?">
          {gate ? "Only if it changes what you’re doing. Parcel and rain go to a quiet list." : "Skipped. Everything goes through."}
        </Node>
        <Down />
        <Node tone={waits ? "good" : "off"} title="Good moment?">
          {rule === "all" && "Skipped. It speaks the moment it knows."}
          {rule === "pause" && "Hold everything until you pause for 0.8 s."}
          {rule === "both" && "Can it wait? Then hold it for a pause. Sam can’t, because your message is about to go."}
        </Node>
        <Down />
        <Node tone={rule === "both" ? "good" : "bad"} title="You">
          {rule === "all" && "Three banners, wherever your sentence happens to be."}
          {rule === "pause" && "Three banners in your pauses, with Sam last in the queue."}
          {rule === "both" && "One banner, straight away: Sam cancelled."}
        </Node>
      </div>
      <div className={controls}>
        <Choice label="Rule" value={rule} onChange={setRule} options={[{ value: "all", label: "Say all" }, { value: "pause", label: "Wait" }, { value: "both", label: "Sort first" }]} />
      </div>
    </Frame>
  );
}

// A made-up morning. `score` is how sure the assistant is that you need to know.
const MORNING = [
  { text: "Tip of the day", score: 1, needed: false },
  { text: "It’s raining", score: 2, needed: false },
  { text: "Sam’s running late too", score: 3, needed: true },
  { text: "Parcel arrived", score: 4, needed: false },
  { text: "Sam cancelled", score: 5, needed: true },
];

/** Raising the bar trades noise you can see for misses you can't. */
export function ThresholdDiagram() {
  const [bar, setBar] = useState(1);
  const cell = (needed: boolean, spoke: boolean, title: string) => {
    const items = MORNING.filter((m) => m.needed === needed && m.score >= bar === spoke);
    const wrong = needed !== spoke && items.length > 0;
    return (
      <div className={`${wrong ? tones.bad : tones.plain} min-h-28 px-3 py-2.5`}>
        <p className={mono}>{title}</p>
        <ul className="mt-1.5 space-y-0.5 text-[12px] leading-snug sm:text-[13px]">
          {items.map((m) => (
            <li key={m.text}>{m.text}</li>
          ))}
        </ul>
      </div>
    );
  };
  const noise = MORNING.filter((m) => !m.needed && m.score >= bar).length;
  const missed = MORNING.filter((m) => m.needed && m.score < bar).length;
  return (
    <Frame caption="A made-up morning. The right side is what you never hear about.">
      <div className={canvas}>
        <div className="grid grid-cols-2 gap-1.5">
          {cell(true, true, "needed, told you")}
          {cell(true, false, "needed, silent")}
          {cell(false, true, "noise, told you")}
          {cell(false, false, "noise, silent")}
        </div>
      </div>
      <div className={`${controls} space-y-2`}>
        <Slider label="How sure it must be" shown={`${bar} of 6`} min={1} max={6} value={bar} onChange={(e) => setBar(e.target.valueAsNumber)} />
        <p role="status" className={result}>
          {noise} {noise === 1 ? "pointless message" : "pointless messages"} you’d see. <span className={missed ? bad : ""}>{missed} {missed === 1 ? "miss" : "misses"} you wouldn’t.</span>
        </p>
      </div>
    </Frame>
  );
}

/** The loop, with the header that can stop it. */
export function LoopDiagram() {
  const [check, setCheck] = useState(false);
  const header = "Auto-Submitted: auto-replied";
  return (
    <Frame caption="Each reply is new mail to the other side. The header is how the other side can tell.">
      <div className={canvas}>
        <Node title="Dana writes">Auto-Submitted: no</Node>
        <Down label="a person, so reply" />
        <Node title="Your out-of-office replies">{header}</Node>
        <Down label={check ? "check the header" : "new mail, so reply"} />
        <Node tone={check ? "good" : "bad"} title={check ? "Dana’s out-of-office stays quiet" : "Dana’s out-of-office replies"}>
          {check ? "It saw a machine wrote it." : header}
        </Node>
        {!check && (
          <>
            <Down label="new mail, so reply" />
            <Node tone="bad" title="Back to your out-of-office">Round again, until a mailbox fills.</Node>
          </>
        )}
      </div>
      <div className={`${controls} flex justify-center`}>
        <Toggle label="Check the header first" checked={check} onChange={setCheck} />
      </div>
    </Frame>
  );
}

const CHANGES = [
  { who: "You edit the deal", by: "you", because: "you" },
  { who: "A routine adds a note", by: "assistant", because: "routine" },
  { who: "You ask the assistant to edit it", by: "assistant", because: "you" },
] as const;

/** Stopping self-triggered work by who made the change, or by what caused it. */
export function CauseDiagram() {
  const [rule, setRule] = useState<"by" | "because">("by");
  return (
    <Frame caption="A routine that watches for changes has to decide which ones count.">
      <div className={canvas}>
        <ul className="space-y-1.5">
          {CHANGES.map((change) => {
            const runs = change[rule] === "you";
            const missed = !runs && change.because === "you";
            return (
              <li key={change.who}>
                <Node tone={missed ? "bad" : runs ? "good" : "off"} title={change.who}>
                  <span className="font-mono">made by {change.by}, caused by {change.because}</span>
                  <br />
                  {runs ? "Routine runs." : missed ? "Routine stays quiet, though you wanted this." : "Ignored. No loop."}
                </Node>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={controls}>
        <Choice label="Ignore changes" value={rule} onChange={setRule} options={[{ value: "by", label: "Made by it" }, { value: "because", label: "Caused by it" }]} />
      </div>
    </Frame>
  );
}

const WRITES = [1, 3, 8];

/** Answer a sender once, then stay quiet for a while. */
export function CooldownDiagram() {
  const [days, setDays] = useState(7);
  const rows: { day: number; replied: boolean }[] = [];
  let last = -Infinity;
  for (const day of WRITES) {
    const replied = day - last >= days;
    if (replied) last = day;
    rows.push({ day, replied });
  }
  return (
    <Frame caption="One sender, three real messages.">
      <div className={canvas}>
        <ol className="space-y-1.5">
          {rows.map((row) => (
            <li key={row.day}>
              <Node tone={row.replied ? "good" : "bad"} title={`Day ${row.day}: Priya writes`}>
                {row.replied ? "Gets your out-of-office. The clock restarts." : "Silence. She was answered recently."}
              </Node>
            </li>
          ))}
        </ol>
      </div>
      <div className={controls}>
        <Slider label="Don’t answer the same person for" shown={`${days} ${days === 1 ? "day" : "days"}`} min={1} max={10} value={days} onChange={(e) => setDays(e.target.valueAsNumber)} />
      </div>
    </Frame>
  );
}
