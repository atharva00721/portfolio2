"use client";

import { useEffect, useRef, useState } from "react";
import { Frame, button, stage } from "./Demo";
import { Eyes, Paper, Robot } from "./Robot";

const W = 360;
const H = 210;
const FLOOR = 186;
const WALL = 236;
const DESK = { x: 44, y: 142 };
const SPOT = 112;
const DRAWER = 298;

// The errand, in seconds: out to the back room, a moment at the drawer, and back.
const OUT = 1.9;
const FILE = 3.1;
const BACK = 4.9;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
const between = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const where = (t: number) =>
  t < FILE ? SPOT + (DRAWER - 36 - SPOT) * ease(between(t, 0, OUT)) : DRAWER - 36 + (SPOT - DRAWER + 36) * ease(between(t, FILE, BACK));

type Act = "give" | "errand" | "done" | "monday" | "replay" | "rest";

/** Hand the robot a note, lose sight of it, then watch the same errand with the light on. */
export function Office() {
  const [act, setAct] = useState<Act>("give");
  const [t, setT] = useState(0);
  const [note, setNote] = useState(DESK);
  const [held, setHeld] = useState(false);
  const [run, setRun] = useState(0);
  const scene = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  const moving = act === "errand" || act === "replay";
  const lit = act === "replay" || act === "rest";

  useEffect(() => {
    if (!moving) return;
    let frame = 0;
    let last = performance.now();
    // The replay waits a beat, so the light comes on before anyone moves.
    let clock = act === "replay" ? -0.9 : 0;
    const tick = (now: number) => {
      clock += Math.min(0.1, Math.max(0, now - last) / 1000);
      last = now;
      setT(Math.min(BACK, Math.max(0, clock)));
      if (clock > BACK) setAct(act === "errand" ? "done" : "rest");
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [act, moving, run]);

  useEffect(() => {
    if (act !== "done") return;
    const timer = setTimeout(() => setAct("monday"), 2400);
    return () => clearTimeout(timer);
  }, [act]);

  const hand = () => {
    setHeld(false);
    setT(0);
    setAct("errand");
  };
  const replay = () => {
    setT(0);
    setRun(run + 1);
    setAct("replay");
  };
  const again = () => {
    setNote(DESK);
    setT(0);
    setAct("give");
  };
  const at = (e: React.PointerEvent) => {
    const r = scene.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const x = where(t);
  const look = moving ? (t < FILE ? (t > 0 ? 1 : 0) : -1) : held ? -1 : 0;
  const bob = moving && (t < OUT || t > FILE) ? Math.sin(t * 16) * 1.2 : 0;
  const filing = between(t, OUT + 0.1, OUT + 0.4) - between(t, FILE - 0.4, FILE - 0.1);
  const open = act === "rest" ? 1 : moving ? filing : 0;
  const drop = between(t, OUT + 0.4, OUT + 0.8);
  const message = {
    give: "Hand the robot your note.",
    errand: t < OUT ? "Off it goes." : t < FILE ? "Clunk." : "Here it comes.",
    done: "That was quick.",
    monday: "It’s Monday. Nobody reminded you.",
    replay: t < OUT ? "Straight past your board…" : t < FILE ? "…and into its own drawer." : "Very pleased with itself.",
    rest: "It did do it. It just told itself.",
  }[act];

  return (
    <Frame caption="A drawing of a real bug. The real assistant has fewer wheels.">
      <div className={`${stage} p-2`}>
        <div ref={scene} className="relative select-none">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={
              lit
                ? "The same office with the back room lit. The robot’s own drawer is in there, with your note in it. Your reminders board is empty."
                : "An office with a desk, a robot and an empty reminders board. Beyond a doorway is a dark back room."
            }
            className="block h-auto w-full rounded-lg bg-white dark:bg-[#1c1c1c]"
          >
            {/* Front room */}
            <rect y={FLOOR} width={W} height={H - FLOOR} className="fill-neutral-200 dark:fill-[#2b2b2b]" />
            <g>
              <rect x="22" y="22" width="40" height="42" rx="4" className="fill-white stroke-neutral-300 dark:fill-[#262626] dark:stroke-white/15" />
              <path d="M22 26a4 4 0 0 1 4-4h32a4 4 0 0 1 4 4v7H22z" className="fill-pink-500" />
              <text key={act === "monday" || lit ? "mon" : "fri"} x="42" y="53" textAnchor="middle" className="walk-up fill-ink text-[13px] font-semibold">
                {act === "monday" || lit ? "Mon" : "Fri"}
              </text>
            </g>
            <g>
              <rect x="136" y="26" width="82" height="66" rx="4" className="fill-white stroke-neutral-300 dark:fill-[#262626] dark:stroke-white/15" />
              <text x="177" y="42" textAnchor="middle" className="fill-ink text-[10px] font-medium">Your reminders</text>
              <path d="M146 49H208" className="stroke-neutral-300 dark:stroke-white/15" />
              <text x="177" y="73" textAnchor="middle" className={`text-[10px] ${act === "monday" || act === "rest" ? "fill-pink-600 dark:fill-pink-400" : "fill-ink-muted"}`}>
                none yet
              </text>
            </g>
            <path d={`M16 157H72M22 157V${FLOOR}M66 157V${FLOOR}`} className="fill-none stroke-neutral-500" strokeWidth="4" strokeLinecap="round" />

            {/* Back room */}
            <rect x={WALL} width={W - WALL} height={FLOOR} className="fill-neutral-100 dark:fill-[#242424]" />
            <g>
              <path d="M298 0V26" className="stroke-neutral-400" />
              <path d="M286 36a12 12 0 0 1 24 0z" className={lit ? "fill-amber-300" : "fill-neutral-500"} />
              <rect x={DRAWER - 18} y="104" width="60" height={FLOOR - 104} rx="4" className="fill-neutral-300 stroke-neutral-400 dark:fill-[#3a3a3a] dark:stroke-white/15" />
              <text x={DRAWER + 12} y="78" textAnchor="middle" className="fill-ink-soft text-[9px]">robot’s stuff</text>
              <rect x={DRAWER - 12} y="150" width="48" height="28" rx="2" className="fill-neutral-200 stroke-neutral-400 dark:fill-[#4a4a4a] dark:stroke-white/15" />
              <path d={`M${DRAWER + 5} 164h14`} className="stroke-neutral-500" strokeWidth="2.500" strokeLinecap="round" />
              {/* The top drawer slides towards the robot, with the note going in behind its front. */}
              <rect x={DRAWER - 12} y="114" width="48" height="28" rx="2" className="fill-neutral-900" opacity={open} />
              {(drop > 0 || act === "rest") && open > 0.02 && (
                <g opacity={act === "rest" ? 1 : open}>
                  <Paper x={DRAWER + 12} y={act === "rest" ? 116 : 100 + drop * 16} tilt={-3} />
                </g>
              )}
              <g transform={`translate(${-open * 5} ${open * 10})`}>
                <rect x={DRAWER - 12} y="114" width="48" height="28" rx="2" className="fill-neutral-200 stroke-neutral-400 dark:fill-[#4a4a4a] dark:stroke-white/15" />
                <path d={`M${DRAWER + 5} 128h14`} className="stroke-neutral-500" strokeWidth="2.500" strokeLinecap="round" />
              </g>
            </g>

            <Robot x={x} y={FLOOR + 4} look={look} bob={bob} />
            {moving && drop === 0 && <Paper x={x + 14} y={FLOOR - 14 + bob} tilt={6} />}

            {/* The dark. Only the eyes get through it. */}
            <g className={`transition-opacity duration-700 ${lit ? "opacity-0" : "opacity-100"}`}>
              <rect x={WALL} width={W - WALL} height={H} className="fill-neutral-900 dark:fill-black" />
              {x > WALL + 14 && (
                <g transform={`translate(${x} ${FLOOR + 4 + bob})`}>
                  <Eyes look={look} />
                </g>
              )}
              <text x={(WALL + W) / 2} y="24" textAnchor="middle" className="fill-neutral-400 text-[10px]">back room</text>
            </g>
            {/* The wall, with a doorway tall enough for the antenna. */}
            <rect x={WALL - 3} width="6" height="122" className="fill-neutral-400 dark:fill-neutral-600" />

            {(act === "done" || act === "monday" || act === "rest") && (
              <g className="walk-up">
                <path d={`M${SPOT - 26} 108h52a8 8 0 0 1 8 8v8a8 8 0 0 1 -8 8h-22l-4 6l-4 -6h-22a8 8 0 0 1 -8 -8v-8a8 8 0 0 1 8 -8z`} className="fill-ink" />
                <text x={SPOT} y="124" textAnchor="middle" className="fill-paper text-[11px] font-medium">Done!</text>
              </g>
            )}
            {act === "give" && <Paper x={note.x} y={note.y} tilt={held ? -5 : 0} />}
          </svg>

          {act === "give" && (
            <button
              type="button"
              aria-label="Your note: call Acme on Mondays. Give it to the robot."
              style={{ left: `${(note.x / W) * 100}%`, top: `${(note.y / H) * 100}%` }}
              className="absolute h-14 w-20 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-lg active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = at(e);
                setHeld(true);
              }}
              onPointerMove={(e) => start.current && setNote(at(e))}
              onPointerUp={(e) => {
                const from = start.current;
                start.current = null;
                if (!from) return;
                const to = at(e);
                setHeld(false);
                if (Math.abs(to.x - SPOT) < 40 && to.y > 100) hand();
                else setNote(DESK);
              }}
              onPointerCancel={() => {
                start.current = null;
                setHeld(false);
                setNote(DESK);
              }}
              // A press from the keyboard has no pointer behind it.
              onClick={(e) => e.detail === 0 && hand()}
            >
              {!held && <span aria-hidden="true" className="absolute inset-2 rounded-lg border-2 border-sky-400 motion-safe:animate-ping" />}
            </button>
          )}
        </div>
      </div>
      <div className={`${stage} flex min-h-40 flex-col items-center justify-center gap-4 px-4 py-4 text-center sm:min-h-32`}>
        <p role="status" className="min-h-7 text-balance text-xl font-semibold leading-snug tracking-tight">
          <span key={message} className="walk-up">{message}</span>
        </p>
        <div className="flex min-h-9 flex-wrap justify-center gap-2">
          {act === "give" && (
            <button type="button" onClick={hand} className={button}>
              Hand it over for me
            </button>
          )}
          {act === "monday" && (
            <button type="button" onClick={replay} className={`${button} !border-ink !bg-ink !px-5 text-paper`}>
              Turn on the back room light
            </button>
          )}
          {act === "rest" && (
            <>
              <button type="button" onClick={replay} className={button}>
                Watch it again
              </button>
              <button type="button" onClick={again} className={`${button} !border-transparent !bg-transparent text-ink-muted hover:text-ink`}>
                Start from Friday
              </button>
            </>
          )}
        </div>
      </div>
    </Frame>
  );
}
