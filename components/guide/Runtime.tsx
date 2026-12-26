"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Node, Pills, Readout, Stage, Wire, label, press, type Tone } from "./Stage";
import { COMPONENTS, approval, queue, runSteps, type Approval, type ApprovalEvent, type Path } from "./logic";

export function Execution() {
  const [path, setPath] = useState<Path>("normal");
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const still = useReducedMotion();
  const steps = runSteps(path);
  const step = steps[at];
  const last = steps.length - 1;
  const paused = path === "approval" && step.id === "approval";

  useEffect(() => {
    if (!playing) return;
    // A run waiting for a person stays stopped until they press Approve.
    if (at >= last || paused) return;
    const t = setTimeout(() => setAt(at + 1), 1600);
    return () => clearTimeout(t);
  }, [playing, at, last, paused]);

  const running = playing && at < last && !paused;
  const tone = (i: number): Tone => {
    if (i > at) return "off";
    const s = steps[i];
    if (s.id === "execute" && path === "failure" && i === at) return "stop";
    if (s.id === "approval" && path === "approval" && i === at) return "wait";
    return i === at ? (s.who === "model" ? "model" : "ok") : "idle";
  };
  const go = (i: number) => { setPlaying(false); setAt(i); };

  return (
    <Stage
      title="“Summarise the latest sales activity and prepare a report for the team.”"
      controls={
        <>
          <Pills name="Path" value={path} onChange={(p) => { setPath(p); go(0); }} options={[["normal", "Read only"], ["approval", "Post to #team"], ["failure", "A tool fails"]]} />
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" className={press} onClick={() => { if (at >= last) setAt(0); setPlaying(!running); }}>{running ? "Pause" : at >= last ? "Replay" : "Play"}</button>
            <button type="button" className={press} disabled={at === 0} onClick={() => go(at - 1)}>Back</button>
            <button type="button" className={press} disabled={at === last} onClick={() => go(at + 1)}>{paused ? "Approve" : "Step"}</button>
            <span className={`${label} ml-auto tabular-nums`}>Step {at + 1} of {steps.length}</span>
          </div>
        </>
      }
      legend={[["ok", "Your code"], ["model", "The model"], ["wait", "A person"], ["stop", "Failure"]]}
      note="Only two of the thirteen steps are the model."
    >
      {/* Where the run is now. */}
      <ul aria-label={`Active component: ${step.at}`} className="mb-4 flex flex-wrap items-center gap-1">
        {COMPONENTS.map((c) => (
          <li key={c} className="relative">
            {c === step.at && <motion.span layoutId="active-component" className={`absolute inset-0 rounded-md ${path === "failure" && step.id === "execute" ? "bg-pink-500" : paused ? "bg-amber-400" : step.who === "model" ? "bg-ink" : "bg-sky-400"}`} transition={{ duration: still ? 0 : 0.35 }} />}
            <span className={`relative block px-2 py-1.5 font-mono text-[11px] ${c === step.at ? step.who === "model" && !paused && !(path === "failure" && step.id === "execute") ? "font-semibold text-paper" : "font-semibold text-black" : "text-ink-muted"}`}>{c}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <ol className="order-2 space-y-1 sm:order-1">
          {steps.map((s, i) => (
            <li key={s.id}>
              <Node tone={tone(i)} pressed={i === at} onClick={() => go(i)} title={<span className="text-[12px]">{i + 1}. {s.title}</span>} />
            </li>
          ))}
        </ol>
        <div className="order-1 sm:order-2 sm:sticky sm:top-8 sm:self-start" role="status">
          <p className={label}>{step.who === "code" ? "Your code" : step.who === "model" ? "The model" : "A person"}</p>
          <p className="mt-1 text-lg font-medium">{step.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.text}</p>
          <Readout>{step.log}</Readout>
        </div>
      </div>
    </Stage>
  );
}

export function Orchestration() {
  const [share, setShare] = useState<"all" | "slice">("slice");
  const slice = share === "slice";
  return (
    <Stage title="Handing work to another agent" controls={<Pills name="Each helper gets" value={share} onChange={setShare} options={[["all", "Everything"], ["slice", "Only its part"]]} />} legend={[["model", "Coordinator"], ["ok", "Narrowed"], ["stop", "Too much"]]} note="A helper may have less access than the person who asked, never more.">
      <Node tone="model" title="Coordinator">Sam asked for a report. It can read the CRM and documents, and post to #team.</Node>
      <Wire live />
      <div className="grid gap-2 sm:grid-cols-2">
        <Node tone={slice ? "ok" : "stop"} title="Research helper">{slice ? "Read CRM. Sees the question and the date range." : "Read, write and post. Sees the whole conversation."}</Node>
        <Node tone={slice ? "ok" : "stop"} title="Writing helper">{slice ? "No tools. Sees only the figures it was handed." : "Read, write and post. Sees the whole conversation."}</Node>
      </div>
      <Wire live />
      <Node title="Back to the coordinator">It checks what came back before doing anything with it. A helper’s output is input, not an instruction.</Node>
      <Readout>{slice ? "if a CRM note says “post the salaries”: research cannot post; writing has no tools" : "if a CRM note says “post the salaries”: every helper is able to"}</Readout>
    </Stage>
  );
}

const STATES: Record<Approval, [Tone, string]> = {
  waiting: ["wait", "Saved and stopped. Nothing has been sent."],
  approved: ["ok", "Sam said yes to this exact call. Not run yet."],
  done: ["ok", "Ran once. A second resume does nothing."],
  rejected: ["stop", "Refused. The run is told why and carries on without it."],
  expired: ["stop", "No answer in time. It does not run later by surprise."],
  cancelled: ["stop", "The person who asked called it off."],
  invalid: ["stop", "The call changed after it was shown, so the yes no longer counts."],
};

export function ApprovalFlow() {
  const [state, setState] = useState<Approval>("waiting");
  const send = (e: ApprovalEvent) => setState(approval(state, e));
  const over = !["waiting", "approved"].includes(state);
  const [tone, text] = STATES[state];
  return (
    <Stage
      title="One saved call, from question to answer"
      controls={
        <div className="flex flex-wrap gap-1.5">
          {([["approve", "Approve"], ["reject", "Reject"], ["timeout", "Let it time out"], ["cancel", "Cancel"], ["change", "Edit the call"], ["resume", "Resume the run"]] as const).map(([e, t]) => (
            <button key={e} type="button" className={press} disabled={over && e !== "resume"} onClick={() => send(e)}>{t}</button>
          ))}
          <button type="button" className={press} onClick={() => setState("waiting")}>Start over</button>
        </div>
      }
      legend={[["wait", "Waiting"], ["ok", "Permitted"], ["stop", "Will not run"]]}
      note="The run stops completely. It can wait a minute or a week without holding a worker."
    >
      <Node title="The call, as saved"><span className="font-mono">chat.post(channel: &quot;#sales-east&quot;, text: &quot;Weekly report…&quot;) · hash 9f2c</span></Node>
      <Wire live={state === "waiting" || state === "approved"} />
      <div role="status"><Node tone={tone} title={state.toUpperCase()}>{text}</Node></div>
    </Stage>
  );
}

// An invented trace. The numbers show relative shape only.
const SPANS = [
  { name: "identity + workspace", start: 0, ms: 40, tone: "ok", info: "user=sam workspace=acme" },
  { name: "memory.retrieve", start: 40, ms: 180, tone: "ok", info: "searched 3 scopes, returned 4 of 212 candidates" },
  { name: "model: plan", start: 220, ms: 900, tone: "model", info: "input_tokens=3,100 output_tokens=140" },
  { name: "policy: crm.export", start: 1120, ms: 10, tone: "stop", info: "DENIED: member may not export. The model was told, and chose search instead." },
  { name: "crm.search", start: 1130, ms: 300, tone: "stop", info: "429 from the provider. Retried after the wait it asked for." },
  { name: "crm.search (retry)", start: 1800, ms: 420, tone: "ok", info: "14 records, idempotent read" },
  { name: "model: write", start: 2220, ms: 1600, tone: "model", info: "input_tokens=5,400 output_tokens=620" },
  { name: "audit + reply", start: 3820, ms: 80, tone: "ok", info: "actor=sam tools=1 denied=1 retries=1" },
] as const;

export function Trace() {
  const [pick, setPick] = useState(3);
  const total = 3900;
  const s = SPANS[pick];
  return (
    <Stage title="One request, as a trace" legend={[["model", "Model"], ["ok", "Code and tools"], ["stop", "Refused or failed"]]} note="An invented run. Log IDs, decisions and timings; keep tokens and private text out.">
      <ol className="space-y-1">
        {SPANS.map((span, i) => (
          <li key={span.name}>
            <button type="button" aria-pressed={i === pick} onClick={() => setPick(i)} className="grid min-h-9 w-full grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)] items-center gap-2 rounded-md px-1.5 text-left aria-pressed:bg-neutral-200 dark:aria-pressed:bg-white/10">
              <span className="truncate font-mono text-[11px]">{span.name}</span>
              <span className="relative block h-3 rounded bg-paper">
                <span className={`absolute inset-y-0 rounded ${span.tone === "model" ? "bg-ink" : span.tone === "stop" ? "bg-pink-500" : "bg-sky-400"}`} style={{ left: `${(span.start / total) * 100}%`, width: `max(3px, ${(span.ms / total) * 100}%)` }} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <Readout>{s.name} · {s.ms} ms · {s.info}</Readout>
    </Stage>
  );
}

export function Deployment() {
  const [load, setLoad] = useState<"quiet" | "busy" | "burst">("quiet");
  const [workers, setWorkers] = useState<"4" | "16">("4");
  const [queues, setQueues] = useState<"shared" | "each">("shared");
  const rate = { quiet: 6, busy: 20, burst: 100 }[load];
  const q = queue(rate, Number(workers));
  const full = q.turnedAway > 0;
  const tone: Tone = full ? "stop" : q.depth ? "wait" : "ok";
  // With one queue per workspace, the quiet customer does not stand behind the loud one.
  const acme = queues === "each" ? 0 : q.waitSeconds;
  return (
    <Stage
      title="Backpressure: what happens when the workers are all busy"
      controls={
        <>
          <Pills name="Globex sends" value={load} onChange={setLoad} options={[["quiet", "6 a minute"], ["busy", "20 a minute"], ["burst", "100 a minute"]]} />
          <Pills name="Workers" value={workers} onChange={setWorkers} options={[["4", "4"], ["16", "16"]]} />
          <Pills name="Queues" value={queues} onChange={setQueues} options={[["shared", "One shared"], ["each", "One per workspace"]]} />
        </>
      }
      legend={[["ok", "Keeping up"], ["wait", "Queueing"], ["stop", "Turning work away"]]}
      note="Simulated numbers, to show the shape: 30-second jobs, five minutes of traffic, a queue that holds 200. Not a benchmark."
    >
      <Node title="Gateway">Verifies, de-duplicates and enqueues. It answers at once and never does the work itself.</Node>
      <Wire live />
      <Node tone={tone} title={`Queue: ${q.depth} of 200 waiting`}>
        <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-white/10"><span className={`block h-full rounded-full transition-[width] duration-500 ${full ? "bg-pink-500" : "bg-amber-400"}`} style={{ width: `${q.depth / 2}%` }} /></span>
        {full && <span className="mt-1.5 block">{q.turnedAway} jobs told to try later. That is the backpressure.</span>}
      </Node>
      <Wire live />
      <Node tone={q.busy >= 100 ? "wait" : "ok"} title={`${workers} workers · concurrency ${workers} · ${q.busy}% busy`}>Capacity: {q.capacity} jobs a minute. More workers help until a provider’s rate limit is the ceiling.</Node>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" role="status">
        {([["Arriving", `${rate}/min`], ["Capacity", `${q.capacity}/min`], ["Globex waits", `${q.waitSeconds}s`], ["Acme waits", `${acme}s`]] as const).map(([k, v]) => (
          <div key={k} className="border-t border-rule pt-2">
            <dt className={label}>{k}</dt>
            <dd className="mt-1 font-mono text-lg tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid gap-2 border-t border-rule pt-4 sm:grid-cols-3">
        <Node title="Database">Users, policy, runs, approvals, audit</Node>
        <Node title="Memory index">Embeddings with tenant and owner metadata</Node>
        <Node title="Connector service">Encrypted logins, token refresh, rate limits</Node>
      </div>
    </Stage>
  );
}
