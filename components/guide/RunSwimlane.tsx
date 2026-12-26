"use client";

// The run as a swimlane. Three lanes say who does each step, so no legend or
// explanation has to. One accent marks where the request is; only the newest hop moves, its
// arrowhead and box arrive with the line, and keyboard stepping is never animated.
import { useState } from "react";
import { Frame, stage } from "@/components/articles/Demo";
import { usePlay } from "./usePlay";

const STEPS = [
  { lane: 2, name: ["Identify", "Sam"], text: "A chat ID becomes one person in one workspace. Both are fixed for the whole run." },
  { lane: 2, name: ["Read what", "Sam may"], text: "Memory and files are filtered by owner and tenant before anything is ranked." },
  { lane: 1, name: ["Pick the", "tools"], text: "The model sees tool names and whose account each one uses. It never sees a token." },
  { lane: 2, name: ["Check", "policy"], text: "The assistant’s role, then Sam’s, then the record itself. Posting needs a yes." },
  { lane: 2, name: ["Run the", "reads"], text: "The program fetches the right login and calls the CRM. A rate limit is waited out and retried." },
  { lane: 1, name: ["Write the", "report"], text: "The model writes from what came back: 14 deals and 2 notes." },
  { lane: 0, name: ["Approve", "the post"], text: "The run stops here with the exact call saved. Nothing has been sent." },
  { lane: 2, name: ["Post and", "log"], text: "Only the saved call runs, once. Who asked and who approved are written down." },
];
const LANES = ["Sam", "Model", "Your code"];

type Box = { x: number; y: number };
const R = 8;
const W = 104;
const H = 48;
const ARROW = "M0 0L-8 -4V4z";

/** A right-angle route with one rounded corner, and where its arrowhead lands (0° points right). */
function route(a: Box, b: Box) {
  if (a.x === b.x) return { d: `M${a.x} ${a.y + H / 2}V${b.y - H / 2}`, tip: `translate(${b.x} ${b.y - H / 2}) rotate(90)` };
  const side = Math.sign(b.x - a.x);
  const end = b.x - (side * W) / 2;
  return { d: `M${a.x} ${a.y + H / 2}V${b.y - R}q0 ${R} ${side * R} ${R}H${end}`, tip: `translate(${end} ${b.y}) rotate(${side > 0 ? 0 : 180})` };
}

function Drawing({ at, go, still }: { at: number; go: (i: number, byKey: boolean) => void; still: boolean }) {
  const lane = (l: number) => 296 - l * 116;
  const boxes = STEPS.map((s, i) => ({ x: lane(s.lane), y: 60 + i * 68 }));
  return (
    <svg viewBox="0 0 360 564" className="mx-auto block w-full max-w-[400px]" role="group" aria-labelledby="run-title run-desc">
      <title id="run-title">One run, by who does each step</title>
      <desc id="run-desc">A request moves between your code and the model, waits for Sam to approve, then is posted and logged.</desc>
      {LANES.map((name, l) => (
        <g key={name}>
          <text x={lane(l)} y={14} textAnchor="middle" className="fill-ink-muted text-[12px]">{name}</text>
          {l < 2 && <line x1={lane(l) - 58} x2={lane(l) - 58} y1={0} y2={564} className="stroke-rule" />}
        </g>
      ))}
      {boxes.slice(1).map((b, i) => {
        const { d, tip } = route(boxes[i], b);
        const drawn = at > i;
        const now = at === i + 1;
        // Only the hop being taken moves. Going back, jumping and keyboard steps are instant.
        const moving = now && !still;
        return (
          <g key={d}>
            <path d={d} fill="none" strokeWidth={1} className="stroke-ink/20" />
            <path d={ARROW} transform={tip} className="fill-ink/30" />
            {/* One accent: only the hop that just happened. Earlier ones settle to ink. */}
            <path data-line d={d} fill="none" strokeWidth={now ? 2 : 1} pathLength={1} strokeDasharray={1} strokeDashoffset={drawn ? 0 : 1} className={`${now ? "stroke-sky-500" : "stroke-ink"} ${moving ? "transition-[stroke-dashoffset] duration-[480ms] ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none" : ""}`} />
            {/* The head is its own shape so it can arrive with the line. */}
            <path data-head d={ARROW} transform={tip} className={`${now ? "fill-sky-500" : "fill-ink"} ${drawn ? "opacity-100" : "opacity-0"} ${moving ? "transition-opacity delay-[400ms] duration-100 motion-reduce:transition-none" : ""}`} />
          </g>
        );
      })}
      {boxes.map((b, i) => {
        const now = i === at;
        const arriving = now && !still && i > 0;
        return (
          <g key={i} role="button" tabIndex={0} aria-current={now ? "step" : undefined} aria-label={`Step ${i + 1}: ${STEPS[i].name.join(" ")}`} onClick={() => go(i, false)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go(i, true))} className="cursor-pointer outline-none transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [transform-box:fill-box] [transform-origin:center] active:scale-[0.97] [&:focus-visible>rect]:stroke-ink">
            <rect x={b.x - W / 2} y={b.y - H / 2} width={W} height={H} rx={8} strokeWidth={now ? 2 : 1} className={`${arriving ? "transition-[fill,stroke,stroke-width] delay-[400ms] duration-150 motion-reduce:delay-0" : ""} ${now ? "fill-sky-100 stroke-sky-500 dark:fill-sky-950" : i < at ? "fill-paper stroke-ink" : "fill-paper stroke-ink/25"}`} />
            {STEPS[i].name.map((line, n) => (
              <text key={line} x={b.x} y={b.y - 3 + n * 16} textAnchor="middle" className={`text-[13px] font-semibold ${i <= at ? "fill-ink" : "fill-ink-muted"}`}>{line}</text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default function RunSwimlane() {
  const play = usePlay(STEPS.length, 1400, 6);
  const at = Math.max(0, play.at);
  const waiting = at === 6;
  // Keyboard stepping is never animated.
  const [byKey, setByKey] = useState(false);
  const go = (i: number, key: boolean) => {
    setByKey(key);
    play.go(i);
  };
  const button = "min-h-11 rounded-full border px-5 text-[13px] transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-ink-muted active:scale-[0.97] disabled:opacity-40";
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && !waiting) go(at + 1, true);
        if (e.key === "ArrowLeft") go(at - 1, true);
      }}
    >
      <Frame caption="Only two of these steps are the model.">
        <div className={`${stage} px-2 py-4 sm:px-6`}>
          <p className="mb-5 text-center font-serif text-xl italic">“Summarise the latest sales activity and prepare a report for the team.”</p>
          <Drawing at={at} go={go} still={byKey} />
        </div>
        <div className={`${stage} space-y-3 px-4 py-3`}>
          <p role="status" className="min-h-12 text-sm leading-relaxed text-ink-soft">
            <span className="mr-2 font-mono text-xs tabular-nums text-ink-muted">{at + 1}/{STEPS.length}</span>
            {STEPS[at].text}
          </p>
          <div className="flex justify-center gap-2">
            {/* One button that changes, so keyboard focus is never dropped and nothing shifts. */}
            <button
              type="button"
              className={`${button} min-w-28 ${waiting ? "border-sky-500" : ""}`}
              onClick={(e) => {
                setByKey(waiting && e.detail === 0);
                if (waiting) play.next();
                else play.toggle();
              }}
            >
              {waiting ? "Approve" : play.running ? "Pause" : play.done ? "Replay" : "Play"}
            </button>
            <button type="button" className={button} disabled={at === 0} onClick={(e) => go(at - 1, e.detail === 0)}>Back</button>
            <button type="button" className={button} disabled={play.done || waiting} onClick={(e) => go(at + 1, e.detail === 0)}>Next</button>
          </div>
        </div>
      </Frame>
    </div>
  );
}
