"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Node, Pills, Readout, Stage, label, press, type Tone } from "./Stage";
import { COMPONENTS, runSteps, type Path } from "./logic";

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
