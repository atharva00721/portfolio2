"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { Compare, Frame, Slider, Toggle, button, stage } from "./Demo";
import {
  COLS, DEFAULT_DRIVE, HOME, ROWS, SPEED, START,
  autopilot, distance, duration, glide, guess, jump, judge, length, pings, real, settled, snap, steer,
  type Drive, type Point,
} from "./drive";

const W = 360;
const H = 220;
const EVERY = 1;
// The demos run ten times faster than a real street, so labels show the real number.
const REAL = 10;
// A long drive is played back faster, so nobody waits more than this many seconds.
const LONGEST = 7;

// Every demo after the first replays the reader's own drive.
let saved = DEFAULT_DRIVE;
const listeners = new Set<() => void>();
const save = (drive: Drive) => {
  saved = drive;
  listeners.forEach((listener) => listener());
};
const useDrive = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => saved,
    () => DEFAULT_DRIVE,
  );

/** Which way the drawn car is facing, from where it was a moment ago. */
function heading(at: (t: number) => Point, t: number) {
  const now = at(t);
  for (const back of [0.06, 0.3, 1, 2]) {
    const was = at(Math.max(0, t - back));
    if (distance(now, was) > 1) return (Math.atan2(now.y - was.y, now.x - was.x) * 180) / Math.PI;
  }
  return 0;
}

function Car({ at, angle = 0, ghost, faded }: { at: Point; angle?: number; ghost?: boolean; faded?: boolean }) {
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${angle})`} opacity={faded ? 0.35 : 1}>
      <rect
        x="-11" y="-6.5" width="22" height="13" rx="4"
        className={ghost ? "fill-none stroke-ink" : "fill-amber-400 stroke-neutral-900/60"}
        strokeDasharray={ghost ? "3 2" : undefined}
      />
      {!ghost && (
        <>
          <rect x="2" y="-5" width="4" height="10" rx="1.5" className="fill-neutral-900/80" />
          <rect x="-8" y="-4.5" width="3" height="9" rx="1.5" className="fill-neutral-900/80" />
        </>
      )}
    </g>
  );
}

function Town({ label, children }: { label: string; children: ReactNode }) {
  const clip = useId();
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full rounded-lg bg-neutral-200 dark:bg-[#242424]">
      <clipPath id={clip}>
        <rect width={W} height={H} rx="8" />
      </clipPath>
      {/* Blocks sit between the roads, and run off the edges of the map. */}
      {[-70, ...COLS].map((x) =>
        [-50, ...ROWS].map((y) => (
          <g key={`${x} ${y}`}>
            <rect x={x + 8} y={y + 8} width="84" height="64" rx="5" className="fill-white dark:fill-[#141414]" />
            <path d={`M${x + 50} ${y + 8}v64M${x + 8} ${y + 40}h84`} className="stroke-neutral-200 dark:stroke-[#242424]" />
          </g>
        )),
      )}
      <circle cx={START.x} cy={START.y} r="5" className="fill-neutral-400" />
      <g>
        <circle cx={HOME.x} cy={HOME.y} r="13" className="fill-sky-400/25" />
        <path d={`M${HOME.x - 7} ${HOME.y}l7 -7l7 7v7h-14z`} className="fill-sky-500" />
      </g>
      <g clipPath={`url(#${clip})`}>{children}</g>
    </svg>
  );
}

const Dots = ({ at }: { at: Point[] }) => at.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3.5" className="fill-sky-500" />);
const line = (points: Point[]) => points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

/** Loops a drive once it scrolls into view. Stays still for reduced motion until asked. */
function useReplay(end: number) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPlaying(true);
      observer.disconnect();
    }, { threshold: 0.4 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      // A short rest at the end before going round again.
      const rate = Math.max(1, end / LONGEST);
      setT((was) => (was > end + 1.2 * rate ? 0 : was + dt * rate));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, end]);

  const at = Math.min(t, end);
  const bar = (
    <div className="flex items-end gap-3">
      <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"} className={`${button} !px-2.5`}>
        {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
      </button>
      <Slider
        label="Your drive"
        shown={`${Math.round(at * REAL)} s`}
        min={0}
        max={end}
        step={0.05}
        value={at}
        onChange={(e) => {
          setPlaying(false);
          setT(e.target.valueAsNumber);
        }}
      />
    </div>
  );
  return { t: at, box, bar };
}

const arrows: Record<string, Point> = {
  ArrowUp: { x: 0, y: -100 },
  ArrowDown: { x: 0, y: 100 },
  ArrowLeft: { x: -100, y: 0 },
  ArrowRight: { x: 100, y: 0 },
};

// After the drive the demo runs through the rest by itself: yours, dots, theirs, rest.
type Act = "drive" | "home" | "yours" | "dots" | "theirs" | "rest";
// Playbacks in the first demo are short, because two of them run back to back.
const SHORT = 4;
// The cab fades out at home and back in at the station, rather than leaping across the map.
const FADE = 0.7;

/**
 * One map from start to finish. The reader's trail draws behind the cab, then the
 * drive plays back twice: as it was, and as the dots told it to the person at home.
 */
export function DriveHome() {
  const [drive, setDrive] = useState<Drive>([{ t: 0, ...START }]);
  const [act, setAct] = useState<Act>("drive");
  const [mode, setMode] = useState<"parked" | "driving" | "auto">("parked");
  const [t, setT] = useState(0);
  // Which playback this is, so pressing the same button again starts it over.
  const [run, setRun] = useState(0);
  const [touring, setTouring] = useState(true);
  const map = useRef<HTMLDivElement>(null);
  const goal = useRef<Point | null>(null);
  const key = useRef<Point | null>(null);

  const end = settled(drive, EVERY) - EVERY;
  const all = pings(drive, end, EVERY);
  const truth = (s: number) => real(drive, s);
  const hop = (s: number) => jump(drive, s, EVERY);
  const now = drive[drive.length - 1];
  const playing = act === "yours" || act === "theirs";
  const leaving = playing && t < -FADE / 2;
  const shown = act === "theirs" && !leaving ? hop : truth;
  const at = playing && !leaving ? Math.max(0, t) : duration(drive);

  // Driving.
  useEffect(() => {
    if (act !== "drive" || mode === "parked") return;
    let frame = 0;
    let last = performance.now();
    let log: Drive = [{ t: 0, ...START }];
    const tick = (time: number) => {
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      const was = log[log.length - 1];
      const target = key.current ? { x: was.x + key.current.x, y: was.y + key.current.y } : goal.current;
      const next = mode === "auto" ? autopilot(was.t + dt) : target ? steer(was, target, SPEED * dt) : was;
      // Time only passes while the cab moves, so nobody has to rewatch a parked car.
      if (distance(was, next) > 0.01) {
        log = [...log, { x: next.x, y: next.y, t: was.t + dt }];
        setDrive(log);
      }
      if (distance(next, HOME) < 3) {
        goal.current = null;
        key.current = null;
        save(log);
        setAct("home");
      } else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [act, mode]);

  // The two pauses: a breath on arrival, and time for the dots to land.
  useEffect(() => {
    if (act !== "home" && act !== "dots") return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => {
        setT(-FADE);
        setAct(still ? "rest" : act === "home" ? "yours" : "theirs");
      },
      act === "home" ? 1100 : 2300,
    );
    return () => clearTimeout(timer);
  }, [act]);

  // The playbacks.
  useEffect(() => {
    if (act !== "yours" && act !== "theirs") return;
    let frame = 0;
    let last = performance.now();
    let clock = -FADE;
    const rate = Math.max(1, end / SHORT);
    const tick = (time: number) => {
      clock += Math.min(0.1, (time - last) / 1000) * (clock < 0 ? 1 : rate);
      last = time;
      setT(Math.min(clock, end));
      if (clock > end + 0.9 * rate) setAct(act === "yours" && touring ? "dots" : "rest");
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [act, run, touring, end]);

  const aim = (e: React.PointerEvent) => {
    const r = map.current!.getBoundingClientRect();
    const to = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    // Close enough to the house counts as the house.
    goal.current = distance(to, HOME) < 22 ? HOME : to;
  };
  const let_go = () => {
    goal.current = null;
  };
  const watch = (which: "yours" | "theirs") => {
    setTouring(false);
    setT(-FADE);
    setRun(run + 1);
    setAct(which);
  };
  const again = () => {
    setDrive([{ t: 0, ...START }]);
    setMode("parked");
    setTouring(true);
    setAct("drive");
  };

  const trail = act === "yours" && !leaving ? [...drive.filter((p) => p.t <= t), truth(Math.max(0, t))] : drive;
  const trailShows = act === "theirs" || (act === "yours" && leaving) ? "opacity-0" : act === "rest" ? "opacity-40" : "opacity-100";
  const dotsShow = act === "dots" || act === "theirs" || act === "rest";
  const metres = Math.round(length(drive));

  const message = {
    drive: mode === "auto" ? "Sit back." : "Drag the cab home.",
    home: `Home. That was ${metres} metres.`,
    yours: "Here’s the drive you made.",
    dots: `Their phone only heard about ${all.length} moments of it.`,
    theirs: "So this is the drive they watched.",
    rest: `You drove ${metres} metres. They got ${all.length} dots.`,
  }[act];

  return (
    <Frame
      caption={
        act === "drive"
          ? "Hold the cab and pull. It only goes where there are roads."
          : "Ten times faster than a real street, with a dot every ten seconds."
      }
    >
      <div className={`${stage} p-2`}>
        <div ref={map} className="relative">
          <Town label="A small town. The cab starts at the station, bottom left. Home is top right.">
            <polyline
              points={line(trail)}
              className={`fill-none stroke-amber-400 transition-opacity duration-300 motion-reduce:transition-none ${trailShows}`}
              strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"
            />
            {dotsShow &&
              all.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x} cy={p.y} r="4.5"
                  className={`dot-land fill-sky-500 transition-opacity duration-300 ${act === "theirs" && i * EVERY > t + 0.01 ? "opacity-20" : ""}`}
                  style={{ animationDelay: `${(i / all.length) * 1200}ms` }}
                />
              ))}
            <g className={`transition-opacity duration-300 ${leaving ? "opacity-0" : ""}`}>
              <Car at={shown(at)} angle={at === 0 ? -90 : heading(shown, at)} />
            </g>
          </Town>
          {act === "drive" && (
            <button
              type="button"
              aria-label="The cab. Drag it, or hold an arrow key to drive."
              style={{ left: `${(now.x / W) * 100}%`, top: `${(now.y / H) * 100}%` }}
              className="absolute size-14 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none select-none rounded-full active:cursor-grabbing"
              onPointerDown={(e) => {
                if (mode === "auto") return;
                e.currentTarget.setPointerCapture(e.pointerId);
                aim(e);
                setMode("driving");
              }}
              onPointerMove={(e) => goal.current && aim(e)}
              onPointerUp={let_go}
              onPointerCancel={let_go}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (!arrows[e.key] || mode === "auto") return;
                e.preventDefault();
                key.current = arrows[e.key];
                setMode("driving");
              }}
              onKeyUp={(e) => {
                if (arrows[e.key] === key.current) key.current = null;
              }}
              onBlur={() => {
                key.current = null;
              }}
            >
              {mode === "parked" && (
                <span aria-hidden="true" className="absolute inset-1.5 rounded-full border-2 border-amber-400 motion-safe:animate-ping" />
              )}
            </button>
          )}
        </div>
      </div>
      {/* Same height in every act, so the map never moves. */}
      <div className={`${stage} flex min-h-56 flex-col items-center justify-center gap-4 px-4 py-4 text-center sm:min-h-32`}>
        <p role="status" className="min-h-14 content-center text-balance text-xl font-semibold leading-snug tracking-tight sm:min-h-7">
          <span key={act} className="walk-up">{message}</span>
        </p>
        <div className="flex min-h-9 flex-wrap justify-center gap-2">
          {act === "drive" && mode === "parked" && (
            <button type="button" onClick={() => setMode("auto")} className={button}>
              Drive for me
            </button>
          )}
          {act !== "drive" && act !== "home" && (
            <>
              <button type="button" aria-pressed={act === "yours"} onClick={() => watch("yours")} className={`${button} aria-pressed:!border-amber-400`}>
                Replay my drive
              </button>
              <button type="button" aria-pressed={act === "theirs"} onClick={() => watch("theirs")} className={`${button} aria-pressed:!border-sky-400`}>
                Replay what they saw
              </button>
              <button type="button" onClick={again} className={`${button} !border-transparent !bg-transparent text-ink-muted hover:text-ink`}>
                Try another route
              </button>
            </>
          )}
        </div>
      </div>
    </Frame>
  );
}

const buildings = (n: number) => (n === 1 ? "1 building" : `${n} buildings`);

export function GlideDemo() {
  const drive = useDrive();
  const { t, box, bar } = useReplay(settled(drive, EVERY));
  const [ghost, setGhost] = useState(false);
  const { houses } = useMemo(() => judge(drive, EVERY, glide), [drive]);
  const truth = (s: number) => real(drive, s);

  const view = (locate: typeof glide, label: string) => {
    const at = (s: number) => locate(drive, s, EVERY);
    return (
      <Town label={label}>
        <Dots at={pings(drive, t, EVERY)} />
        {ghost && <Car at={truth(t)} angle={heading(truth, t)} ghost />}
        <Car at={at(t)} angle={heading(at, t)} />
      </Town>
    );
  };
  return (
    <div ref={box}>
      <Compare
        caption="The same dots on both sides. Only the drawing is different."
        wrong={{ setting: "draw: each dot", body: view(jump, "The cab hopping from dot to dot"), note: "True, and it looks broken." }}
        right={{
          setting: "draw: slide between",
          body: view(glide, "The cab sliding between dots"),
          note: `Looks alive. ${houses ? `Drives through ${buildings(houses)}.` : "Always a little late."}`,
        }}
        controls={
          <>
            {bar}
            <div className="mt-3">
              <Toggle label="Show the real cab" checked={ghost} onChange={setGhost} />
            </div>
          </>
        }
      />
    </div>
  );
}

const straight = (drive: Drive, t: number, every: number) => guess(drive, t, every);
const onRoad = (drive: Drive, t: number, every: number) => snap(guess(drive, t, every));

export function GuessDemo() {
  const drive = useDrive();
  const [every, setEvery] = useState(1);
  const { t, box, bar } = useReplay(settled(drive, every));
  const [a, b] = useMemo(() => [judge(drive, every, straight), judge(drive, every, onRoad)], [drive, every]);
  const truth = (s: number) => real(drive, s);

  const view = (locate: typeof straight, label: string) => {
    const at = (s: number) => locate(drive, s, every);
    return (
      <Town label={label}>
        <Dots at={pings(drive, t, every)} />
        <Car at={truth(t)} angle={heading(truth, t)} ghost />
        <Car at={at(t)} angle={heading(at, t)} />
      </Town>
    );
  };
  return (
    <div ref={box}>
      <Compare
        caption="The dashed cab is the real one. Watch what happens just after a turn."
        wrong={{
          setting: "guess: straight on",
          body: view(straight, "The cab guessed in a straight line"),
          note: `${a.off} m out on average, through ${buildings(a.houses)}.`,
        }}
        right={{
          setting: "guess: stay on roads",
          body: view(onRoad, "The cab guessed along the nearest road"),
          note: `${b.off} m out on average, and never indoors.`,
        }}
        controls={
          <>
            <Slider label="A dot every" shown={`${every * REAL} s`} min={0.5} max={3} step={0.5} value={every} onChange={(e) => setEvery(e.target.valueAsNumber)} />
            <div className="mt-4">{bar}</div>
          </>
        }
      />
    </div>
  );
}

// The moment the default drive goes quiet: halfway along the middle road, heading east.
const QUIET = 2.6;

export function SilenceDemo() {
  const [silence, setSilence] = useState(12);
  const last = real(DEFAULT_DRIVE, QUIET);
  const far = (SPEED / REAL) * silence;
  const made_up = { x: Math.min(HOME.x, last.x + far), y: last.y };
  return (
    <Compare
      caption="Both apps last heard from the cab at the blue dot."
      wrong={{
        setting: "silence: keep rolling",
        body: (
          <Town label="The cab drawn further along the road, as if nothing happened">
            <Dots at={[last]} />
            <Car at={made_up} />
          </Town>
        ),
        note: silence ? "“2 min away.” Says who?" : "“2 min away.”",
      }}
      right={{
        setting: "silence: say so",
        body: (
          <Town label={`A faded cab inside a circle ${Math.round(far)} metres wide in every direction`}>
            <circle cx={last.x} cy={last.y} r={Math.max(6, far)} className="fill-sky-400/20 stroke-sky-500" />
            <Car at={last} faded={silence > 0} />
            <Dots at={[last]} />
          </Town>
        ),
        note: silence ? `“Last seen ${silence} seconds ago.” Within ${Math.round(far)} m.` : "“2 min away.”",
      }}
      controls={<Slider label="Nothing heard for" shown={`${silence} s`} min={0} max={30} value={silence} onChange={(e) => setSilence(e.target.valueAsNumber)} />}
    />
  );
}
