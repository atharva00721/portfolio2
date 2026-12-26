"use client";

import { motion, useReducedMotion } from "motion/react";
import { Pills, Stage, label, press } from "./Stage";
import { usePlay } from "./usePlay";
import { COMPONENTS, runSteps, type Path } from "./logic";
import { useState } from "react";

/* 06 · animated timeline: components down the side, the thirteen steps across. */
export function Execution() {
  const [path, setPath] = useState<Path>("normal");
  const steps = runSteps(path);
  // A run waiting for a person stays stopped until they press Approve.
  const play = usePlay(steps.length, 1500, path === "approval" ? 8 : -2);
  const still = useReducedMotion();
  const at = Math.max(0, play.at);
  const step = steps[at];
  const paused = path === "approval" && step.id === "approval";
  const colour = (i: number) => (path === "failure" && steps[i].id === "execute" ? "#fb7185" : path === "approval" && steps[i].id === "approval" ? "#fbbf24" : steps[i].who === "model" ? "#a78bfa" : "#22d3ee");
  return (
    <Stage
      title="“Summarise the latest sales activity and prepare a report for the team.”"
      controls={
        <>
          <Pills name="Path" value={path} onChange={(p) => { setPath(p); play.go(-1); }} options={[["normal", "Read only"], ["approval", "Post to #team"], ["failure", "A tool fails"]]} />
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={press} onClick={play.toggle}>{play.running ? "Pause" : play.done ? "Replay" : "Play"}</button>
            <button type="button" className={press} disabled={at === 0} onClick={() => play.go(at - 1)}>Back</button>
            <button type="button" className={press} disabled={play.done} onClick={() => (paused ? play.next() : play.go(play.at + 1))}>{paused ? "Approve" : "Step"}</button>
            <span className={`${label} ml-auto tabular-nums`}>Step {at + 1} of {steps.length}</span>
          </div>
        </>
      }
      legend={[["ok", "Your code"], ["model", "The model"], ["wait", "A person"], ["stop", "Failure"]]}
      note="Only two of the thirteen steps are the model."
    >
      <div className="space-y-px">
        {COMPONENTS.map((c) => (
          <div key={c} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[6rem_minmax(0,1fr)]">
            <span className={`font-mono text-[10px] sm:text-xs ${c === step.at ? "text-white" : "text-white/40"}`}>{c}</span>
            <div className="grid border-b border-white/10" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
              {steps.map((s, i) => (
                <button key={s.id} type="button" tabIndex={s.at === c ? 0 : -1} aria-hidden={s.at !== c} aria-label={`${i + 1}. ${s.title}`} onClick={() => play.go(i)} className="relative grid h-9 place-items-center">
                  {s.at === c && <span className="h-3 w-full max-w-6 rounded-full transition-opacity duration-300" style={{ background: colour(i), opacity: i <= at ? 0.9 : 0.16 }} />}
                  {s.at === c && i === at && <motion.span layoutId="run-marker" transition={{ duration: still ? 0 : 0.5 }} className="absolute size-7 rounded-full border-2 border-white" />}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div role="status">
          <p className={label}>{paused ? "Stopped: waiting for a person" : step.who === "code" ? "Your code" : step.who === "model" ? "The model" : "A person"}</p>
          <p className="mt-1.5 text-xl font-medium leading-snug">{at + 1}. {step.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-white/70">{step.text}</p>
        </div>
        <div className="min-w-0 rounded-lg border border-white/10 bg-black/40 p-3 font-mono text-[11px] leading-relaxed">
          <p className={label}>State of the run</p>
          <ul className="mt-2">
            {steps.slice(Math.max(0, at - 4), at + 1).map((s, i, shown) => (
              <li key={s.id} className={`[overflow-wrap:anywhere] ${i === shown.length - 1 ? "text-white" : "text-white/40"}`}>{s.log}</li>
            ))}
          </ul>
        </div>
      </div>
    </Stage>
  );
}
