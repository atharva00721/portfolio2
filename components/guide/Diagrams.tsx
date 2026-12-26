// The guide's three still drawings: thin lines, one accent (sky, as in the other articles),
// nothing to click. The run, which does move, is in RunSwimlane.tsx.
import { Frame, mono, stage } from "@/components/articles/Demo";

const box = "rounded-lg border bg-paper px-3.5 py-2.5 text-center";
const accent = "rounded-lg border border-sky-500 bg-sky-400/10 px-3.5 py-2.5 text-center";
const title = "block text-[13px] font-semibold leading-snug";
const sub = "block text-[12px] leading-snug text-ink-soft";
const Line = () => <span aria-hidden="true" className="mx-auto block h-5 w-px bg-ink/30" />;

function Step({ name, does, focal }: { name: string; does: string; focal?: boolean }) {
  return (
    <div className={focal ? accent : box}>
      <span className={title}>{name}</span>
      <span className={sub}>{does}</span>
    </div>
  );
}

export function Architecture() {
  return (
    <Frame caption="One box is the model. You write the rest.">
      <div className={`${stage} px-4 py-6 sm:px-12`}>
        <Step name="A message arrives" does="chat, email or a schedule" />
        <Line />
        <Step name="Who, and where" does="one person, one workspace" />
        <Line />
        <Step name="Gather" does="only what this request may read" />
        <Line />
        <Step name="The model" does="reads it and proposes calls" focal />
        <Line />
        <Step name="Check" does="allow, refuse or ask a person" />
        <Line />
        <Step name="Act and write it down" does="the right login, one reply, a log" />
      </div>
    </Frame>
  );
}

const PASS = [
  ["How to build a sales report", "the assistant’s own"],
  ["The quarter closes on the last Friday", "Acme, shared"],
  ["14 deals changed this week", "this task"],
];
const STOP = [
  ["Sam likes five bullets, no preamble", "personal, and others are in the room"],
  ["Globex pricing notes", "another workspace"],
];

function Notes({ heading, rows, passes }: { heading: string; rows: string[][]; passes?: boolean }) {
  return (
    <div>
      <p className={`${mono} border-b pb-2`}>{heading}</p>
      <ul>
        {rows.map(([text, why]) => (
          <li key={text} className="flex gap-3 border-b py-2.5 last:border-0">
            <span aria-hidden="true" className={`w-0.5 shrink-0 ${passes ? "bg-sky-500" : "bg-ink/20"}`} />
            <span>
              <span className={`block text-[13px] leading-snug ${passes ? "" : "text-ink-muted"}`}>{text}</span>
              <span className="block text-[12px] text-ink-muted">{why}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Memory() {
  return (
    <Frame caption="The filter runs before the model reads anything.">
      <div className={`${stage} space-y-5 p-4 sm:p-6`}>
        <p className="text-center font-serif text-xl italic">Sam, in a shared channel: “Write this week’s report.”</p>
        <Notes heading="Reaches the model" rows={PASS} passes />
        <Notes heading="Stops at the filter" rows={STOP} />
      </div>
    </Frame>
  );
}

function Check({ question, no }: { question: string; no: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] items-center">
      <div className={accent}>
        <span className={title}>{question}</span>
      </div>
      <span aria-hidden="true" className="h-px bg-ink/30" />
      <p className="pl-2 text-[12px] leading-snug text-ink-muted">
        <b className="font-semibold text-ink">No.</b> {no}
      </p>
    </div>
  );
}
// Sits under the left column, so the line runs straight down the "yes" path.
const Down = () => (
  <div className="grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)]">
    <Line />
  </div>
);

export function Permissions() {
  return (
    <Frame caption="Both checks run on the server. Hiding a button is neither.">
      <div className={`${stage} p-4 sm:p-6`}>
        <Check question="May this person read it?" no="It is never fetched." />
        <Down />
        <div className="grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)]">
          <Step name="The model" does="proposes an action" />
        </div>
        <Down />
        <Check question="May the assistant and the person do it?" no="Nothing runs, and it says so." />
        <Down />
        <div className="grid grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)]">
          <Step name="Run it" does="risky calls wait for a yes first" />
        </div>
      </div>
    </Frame>
  );
}
