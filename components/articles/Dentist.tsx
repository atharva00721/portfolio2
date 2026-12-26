"use client";

import { useEffect, useRef, useState } from "react";
import { Frame, button, stage } from "./Demo";
import { Robot } from "./Robot";

const W = 360;
const H = 236;
const HOURS = [1, 2, 3, 4, 5, 6];
const OLD = 2;
const row = (hour: number) => 46 + (hour - 1) * 30;

type Act = "ready" | "early" | "wrong" | "why" | "again" | "right";

/** Move the appointment, get shouted at for the old time, find out why, fix it. */
export function Dentist() {
  const [act, setAct] = useState<Act>("ready");
  const [hour, setHour] = useState(OLD);
  const [drag, setDrag] = useState<number | null>(null);
  const [clock, setClock] = useState(1);
  const scene = useRef<HTMLDivElement>(null);
  const grip = useRef(0);

  const running = act === "early" || act === "again";
  const until = act === "early" ? OLD : hour;

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = performance.now();
    // A beat first, so there is time to read the line underneath.
    let now = 1 - 0.9;
    const tick = (time: number) => {
      now += Math.min(0.1, Math.max(0, time - last) / 1000) * 0.9;
      last = time;
      setClock(Math.min(until, Math.max(1, now)));
      if (now >= until) setAct(act === "early" ? "wrong" : "right");
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [act, running, until]);

  const move = (to: number) => {
    setHour(to);
    setAct("early");
  };
  const pointer = (e: React.PointerEvent) => {
    const r = scene.current!.getBoundingClientRect();
    return ((e.clientY - r.top) / r.height) * H;
  };
  const next = () => {
    if (act === "ready") move(4);
    else if (act === "wrong") setAct("why");
    else if (act === "why") {
      setClock(1);
      setAct("again");
    } else {
      setHour(OLD);
      setClock(1);
      setAct("ready");
    }
  };

  const top = drag ?? row(hour);
  const loud = act === "wrong" || act === "right";
  const message = {
    ready: "The dentist rang. Drag it to a later time.",
    early: `Moved to ${hour}pm. Now the afternoon starts.`,
    wrong: `It’s wrong. You moved it to ${hour}.`,
    why: "It’s still reading this morning’s copy.",
    again: "No copy this time. It has to look at yours.",
    right: "Right on time. There’s only one calendar now.",
  }[act];
  const label = { ready: "Move it for me", early: "", wrong: "Why did it say that?", why: "Throw its copy away", again: "", right: "Start over" }[act];
  const speech = {
    ready: ["Dentist at 2.", "I’ll tell you!"],
    early: ["Don’t worry,", "I’m on it!"],
    wrong: ["It’s 2! Dentist!", "Go, go, go!"],
    why: ["But I wrote", "it down…"],
    again: ["I’ll check", "your calendar."],
    right: [`It’s ${hour}! Dentist!`, "Go, go, go!"],
  }[act];

  return (
    <Frame caption="A made-up afternoon. The mistake is a real kind of mistake.">
      <div className={`${stage} p-2`}>
        <div ref={scene} className="relative select-none">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Your calendar, with the dentist at ${hour}pm, next to a small robot.${act === "why" ? " The robot’s own copy says 2pm." : ""}`}
            className="block h-auto w-full rounded-lg bg-[#faf6f0] dark:bg-[#1d1b1a]"
          >
            <rect x="12" y="12" width="168" height="212" rx="10" className="fill-white stroke-neutral-300 dark:fill-[#262423] dark:stroke-white/15" />
            <path d="M12 36V22a10 10 0 0 1 10 -10H170a10 10 0 0 1 10 10V36z" className="fill-pink-400" />
            <text x="96" y="29" textAnchor="middle" className="fill-white text-[12px] font-semibold">Your calendar</text>
            {HOURS.map((h) => (
              <g key={h}>
                <text x="46" y={row(h) + 17} textAnchor="end" className="fill-ink-muted text-[11px]">{h}pm</text>
                {h > 1 && <path d={`M52 ${row(h) - 1}H174`} className="stroke-neutral-200 dark:stroke-white/10" />}
              </g>
            ))}
            {hour !== OLD && drag === null && (
              <rect x="54" y={row(OLD) + 2} width="118" height="24" rx="6" className="fill-none stroke-neutral-400" strokeDasharray="3 4" />
            )}
            <g transform={`translate(0 ${top - row(OLD)})`}>
              <g className={act === "right" ? "robot-hop" : ""}>
                <rect x="54" y={row(OLD) + 1} width="118" height="26" rx="6" className="fill-sky-400" />
                <text x="66" y={row(OLD) + 18} className="fill-sky-950 text-[12px] font-semibold">Dentist</text>
                {act === "ready" && <path d={`M156 ${row(OLD) + 10}h8M156 ${row(OLD) + 14}h8M156 ${row(OLD) + 18}h8`} className="stroke-sky-950/60" strokeWidth="1.500" strokeLinecap="round" />}
              </g>
            </g>
            {act !== "ready" && (
              <g transform={`translate(0 ${row(clock) + 1})`}>
                <path d="M52 0H176" className="stroke-pink-500" strokeWidth="2" />
                <circle cx="52" cy="0" r="4" className="fill-pink-500" />
              </g>
            )}

            <Robot
              x={284} y={222} scale={1.42}
              mood={act === "right" ? "happy" : act === "wrong" || drag !== null ? "wow" : act === "why" ? "sad" : "calm"}
              arms={loud ? "up" : "down"}
              look={{ x: act === "why" ? -0.6 : act === "wrong" || act === "right" ? 0 : -1, y: drag !== null ? (drag - 110) / 80 : act === "why" ? 0.6 : 0 }}
            />
            {act === "why" && (
              <g className="walk-up">
                <g transform="translate(222 176) rotate(-5)">
                  <rect x="-34" y="-26" width="68" height="50" rx="4" className="fill-yellow-100 stroke-pink-500" strokeWidth="2" />
                  <text y="-10" textAnchor="middle" className="fill-neutral-500 text-[9px]">robot’s copy</text>
                  <text y="5" textAnchor="middle" className="fill-neutral-900 text-[12px] font-semibold">Dentist</text>
                  <text y="18" textAnchor="middle" className="fill-pink-600 text-[12px] font-semibold">2pm</text>
                </g>
              </g>
            )}
            <g key={act} className="walk-up">
              <path d="M206 20H342a10 10 0 0 1 10 10V66a10 10 0 0 1 -10 10H292l-7 9l-7 -9H206a10 10 0 0 1 -10 -10V30a10 10 0 0 1 10 -10z" className={act === "wrong" ? "fill-pink-500" : "fill-ink"} />
              <text x="274" textAnchor="middle" className={`text-[14px] font-semibold ${act === "wrong" ? "fill-white" : "fill-paper"}`}>
                <tspan x="274" y="44">{speech[0]}</tspan>
                <tspan x="274" y="63">{speech[1]}</tspan>
              </text>
            </g>
          </svg>

          {act === "ready" && (
            <button
              type="button"
              aria-label="Dentist, 2pm. Drag it to a later time, or press Enter to move it to 4pm."
              style={{ left: `${(54 / W) * 100}%`, width: `${(118 / W) * 100}%`, top: `${((top - 4) / H) * 100}%`, height: `${(36 / H) * 100}%` }}
              className="absolute cursor-grab touch-none rounded-lg active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                grip.current = pointer(e) - row(OLD);
                setDrag(row(OLD));
              }}
              onPointerMove={(e) => drag !== null && setDrag(Math.min(row(6), Math.max(row(1), pointer(e) - grip.current)))}
              onPointerUp={(e) => {
                if (drag === null) return;
                // Read the drop itself. The last move may not have been drawn yet.
                const at = pointer(e) - grip.current;
                const to = HOURS.reduce((a, b) => (Math.abs(row(b) - at) < Math.abs(row(a) - at) ? b : a));
                setDrag(null);
                if (to > OLD) move(to);
              }}
              onPointerCancel={() => setDrag(null)}
              // A press from the keyboard has no pointer behind it.
              onClick={(e) => e.detail === 0 && move(4)}
            >
              {drag === null && <span aria-hidden="true" className="absolute inset-0 rounded-lg border-2 border-sky-400 motion-safe:animate-ping" />}
            </button>
          )}
        </div>
      </div>
      <div className={`${stage} flex min-h-40 flex-col items-center justify-center gap-4 px-4 py-4 text-center sm:min-h-32`}>
        <p role="status" className="min-h-14 content-center text-balance text-xl font-semibold leading-snug tracking-tight sm:min-h-7">
          <span key={act} className="walk-up">{message}</span>
        </p>
        <div className="min-h-9">
          {label && (
            <button
              type="button"
              onClick={next}
              className={act === "wrong" || act === "why" ? `${button} !border-ink !bg-ink !px-5 text-paper` : button}
            >
              {label}
            </button>
          )}
        </div>
      </div>
    </Frame>
  );
}

const rows = [
  ["Getting going", "Quick. The hard part is done.", "Slow. You write the hard part."],
  ["Changing it", "Patch it from outside, and hope.", "Open the file and change it."],
  ["Its updates", "Free, and they can break your patches.", "None, unless you write them."],
  ["Your data", "It keeps a copy.", "It reads the real thing."],
  ["When it breaks", "Somebody else might fix it.", "Hello. It’s you."],
];

/** What we had and what we chose, bad parts included. */
export function Tradeoffs() {
  return (
    <Frame caption="Neither side wins every row. That’s why it took us a while.">
      <div className={`${stage} overflow-hidden`}>
        <table className="w-full text-left text-[13px] leading-snug">
          <thead>
            <tr className="border-b">
              <td className="hidden sm:table-cell" />
              <th scope="col" className="w-1/2 px-3 py-3 font-semibold sm:w-[38%] sm:px-4">Borrow a whole assistant</th>
              <th scope="col" className="w-1/2 px-3 py-3 font-semibold sm:w-[38%] sm:px-4">Build the middle yourself</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, borrow, build]) => (
              <tr key={name} className="border-b align-top last:border-0">
                <th scope="row" className="hidden px-4 py-3 font-normal text-ink-muted sm:table-cell">{name}</th>
                {[borrow, build].map((text) => (
                  <td key={text} className="px-3 py-3 text-ink-soft sm:px-4">
                    <span aria-hidden="true" className="mb-0.5 block text-[11px] text-ink-muted sm:hidden">{name}</span>
                    {text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}
