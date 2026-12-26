"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { Choice, Frame, button, mono, stage } from "./Demo";
import {
  DEFAULT_TAKE, NEWS, PAUSE, SAM, SCENE, cutWord, interrupt, pauses, plan, step, stops, textAt, told, undisturbed, watchable,
  type Rule, type Scene, type Take,
} from "./typing";

// Every demo after the first replays what the reader typed.
let saved = DEFAULT_TAKE;
const listeners = new Set<() => void>();
const save = (take: Take) => {
  saved = take;
  listeners.forEach((listener) => listener());
};
const useTake = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => saved,
    () => DEFAULT_TAKE,
  );

const main = "min-h-11 rounded-xl bg-ink px-5 text-sm font-medium text-paper aria-disabled:opacity-40";
const seconds = (s: number) => `${s.toFixed(1)}\u00a0s`;

/** The message to Sam. Anything the assistant says lands on top of it. */
function Box({ banner, onDismiss, children }: { banner?: string; onDismiss?: () => void; children: React.ReactNode }) {
  return (
    <div className={`${stage} relative px-4 pb-4 sm:px-5`}>
      <p className="flex h-16 items-center border-b text-sm text-ink-muted">
        To: <span className="ml-1.5 font-medium text-ink">Sam</span>
      </p>
      {banner && (
        <div className="walk-up !absolute inset-x-2 top-2 !flex min-h-12 items-center justify-between gap-3 rounded-xl border border-neutral-300 bg-white py-1.5 pl-4 pr-1 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.35)] dark:border-white/15 dark:bg-[#222]">
          <p className="text-sm leading-snug">{banner}</p>
          {onDismiss && (
            <button type="button" aria-label="Dismiss" onClick={onDismiss} className="grid size-11 shrink-0 place-items-center text-ink-muted hover:text-ink">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

function Written({ text, caret }: { text: string; caret?: boolean }) {
  return (
    <p className="min-h-24 pt-3 text-[17px] leading-relaxed [overflow-wrap:anywhere]">
      {text}
      {caret && <span aria-hidden="true" className="ml-px inline-block h-5 w-0.5 translate-y-1 bg-sky-500 motion-safe:animate-pulse" />}
    </p>
  );
}

// Characters typed when the first and second messages turn up.
const AT = [8, 24];
const SHOWN = 3200;

/** The reader writes a text. Two things worth nothing land on it while they do. */
export function Compose() {
  const [text, setText] = useState("");
  const [sent, setSent] = useState<"no" | "yes" | "auto">("no");
  const [banner, setBanner] = useState<number | null>(null);
  const take = useRef<Take>({ keys: [], drops: [], end: 0 });
  const start = useRef(0);
  const hide = useRef<ReturnType<typeof setTimeout>>(undefined);
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => {
    clearTimeout(hide.current);
    clearTimeout(idle.current);
  }, []);

  const now = () => (performance.now() - start.current) / 1000;
  const dismiss = () => {
    clearTimeout(hide.current);
    const drop = take.current.drops.at(-1);
    if (drop) drop.gone = Math.min(drop.gone, now());
    setBanner(null);
  };
  const type = (value: string) => {
    const { keys, drops } = take.current;
    if (!keys.length) start.current = performance.now();
    const t = keys.length ? now() : 0;
    keys.push({ t, text: value });
    setText(value);
    if (drops.length < AT.length && value.length >= AT[drops.length]) {
      const news = drops.length;
      drops.push({ key: keys.length - 1, said: news, gone: t + SHOWN / 1000 });
      setBanner(news);
      clearTimeout(hide.current);
      hide.current = setTimeout(() => setBanner(null), SHOWN);
    }
    // Kept once they pause, in case they read on without pressing Send. Never mid-word,
    // or the replay below would start while they are still writing.
    clearTimeout(idle.current);
    idle.current = setTimeout(() => save({ keys: [...keys], drops: [...drops], end: t + 0.5 }), 2500);
  };
  const send = () => {
    if (!text.trim()) return;
    clearTimeout(hide.current);
    clearTimeout(idle.current);
    setBanner(null);
    save({ keys: [...take.current.keys], drops: [...take.current.drops], end: now() });
    setSent("yes");
  };
  const again = () => {
    clearTimeout(idle.current);
    take.current = { keys: [], drops: [], end: 0 };
    setText("");
    setSent("no");
    save(DEFAULT_TAKE);
  };

  return (
    <Frame caption={sent === "no" ? "Nothing you type leaves your browser." : "Sam will understand."}>
      <Box banner={banner === null ? undefined : NEWS[banner]} onDismiss={dismiss}>
        {sent === "no" ? (
          <>
            <label htmlFor="to-sam" className="sr-only">Your message to Sam</label>
            <textarea
              id="to-sam"
              rows={3}
              maxLength={140}
              value={text}
              placeholder="Running late because…"
              autoComplete="off"
              onChange={(e) => type(e.target.value.replace(/\n/g, " "))}
              onKeyDown={(e) => {
                if (e.key === "Escape") dismiss();
                if (e.key === "Enter") {
                  e.preventDefault();
                  send();
                }
              }}
              className="block w-full resize-none bg-transparent pt-3 text-[17px] leading-relaxed outline-none placeholder:text-neutral-400"
            />
          </>
        ) : (
          <Written text={sent === "auto" ? textAt(DEFAULT_TAKE, DEFAULT_TAKE.end) : text} />
        )}
        <div className="flex items-center justify-between gap-3">
          {sent === "no" ? (
            <>
              <button
                type="button"
                onClick={() => {
                  save(DEFAULT_TAKE);
                  setSent("auto");
                }}
                className={`${button} ${text ? "invisible" : ""}`}
              >
                Type it for me
              </button>
              <button type="button" aria-disabled={!text.trim()} onClick={send} className={main}>Send</button>
            </>
          ) : (
            <>
              <p role="status" className="text-sm text-ink-muted">Sent.</p>
              <button type="button" onClick={again} className={button}>Write another</button>
            </>
          )}
        </div>
      </Box>
    </Frame>
  );
}

/** A clock that runs from 0 to `end` once. Starts when scrolled to, unless motion is reduced. */
function usePlayer(end: number) {
  const [t, setT] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setRun(1);
      seen.disconnect();
    }, { threshold: 0.6 });
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!run) return;
    let frame = 0;
    const from = performance.now();
    const tick = (time: number) => {
      const next = Math.min(end, Math.max(0, (time - from) / 1000));
      setT(next);
      if (next < end) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, end]);

  return { t: t === null ? end : Math.min(t, end), playing: t !== null && t < end, box, play: () => setRun((n) => n + 1) };
}

/** What the reader did without noticing: every key, and where the typing stopped. */
export function Replay() {
  const real = useTake();
  // A new message gets a fresh player, so it starts when the reader next reaches it.
  return <Playback key={`${real.end}-${real.keys.length}`} real={real} />;
}

function Playback({ real }: { real: Take }) {
  const take = useMemo(() => watchable(real), [real]);
  const { t, playing, box, play } = usePlayer(take.end);
  const stopped = stops(real);
  const gaps = real.keys.slice(1).map((key, i) => key.t - real.keys[i].t).sort((a, b) => a - b);
  const usual = gaps[Math.floor(gaps.length / 2)] ?? 0.2;
  const worst = stopped.reduce<number>((best, s, i) => ((s ?? -1) > (stopped[best] ?? -1) ? i : best), 0);
  const long = stopped[worst] ?? 0;
  const drop = take.drops[worst];
  const held = pauses(real);
  const at = held[worst];
  const word = at != null ? cutWord(take, take.keys[at].t) : null;
  const banner = take.drops.findLast((d) => take.keys[d.key].t <= t && t < d.gone);

  let headline = "You were too quick. It didn’t get a word in.";
  let line = "You sent it before anything turned up.";
  if (take.drops.length) {
    if (stopped.every((s) => s === null)) {
      headline = "It was still up when you finished.";
      line = "Either you didn’t see it or you didn’t care. Both happen.";
    } else if (long >= Math.max(PAUSE, usual * 3)) {
      headline = `“${NEWS[drop.said]}” landed, and ${take.auto ? "our typist" : "you"} stopped for ${seconds(long)}.`;
      line = `${word ? `Halfway through “${word}”. ` : ""}The usual gap between keys was ${seconds(usual)}.`;
    } else {
      headline = "You didn’t flinch.";
      line = `The longest you stopped after one was ${seconds(long)}. Not everybody types through it.`;
    }
  }

  return (
    <Frame caption={take.auto ? "Our typist, since you didn’t." : "Your typing, at the speed you did it. Long waits are cut short."}>
      <div ref={box}>
        <Box banner={banner ? NEWS[banner.said] : undefined}>
          <Written text={textAt(take, t)} caret={playing} />
          {/* One mark per key. The pink stretches are where something had just landed. */}
          <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" className="h-8 w-full">
            {held.map((i, n) => {
              if (i === null) return null;
              const from = take.keys[i].t;
              const to = take.keys[i + 1].t;
              return <rect key={n} x={(from / take.end) * 100} y="0" width={(Math.max(0, Math.min(t, to) - from) / take.end) * 100} height="10" className="fill-pink-500/30" />;
            })}
            {take.keys.map((key, i) => (
              <path key={i} d={`M${(key.t / take.end) * 100} 2v6`} vectorEffect="non-scaling-stroke" className={key.t <= t ? "stroke-ink" : "stroke-neutral-300 dark:stroke-white/15"} />
            ))}
          </svg>
        </Box>
      </div>
      <div className={`${stage} flex min-h-40 flex-col items-center justify-center gap-3 px-4 py-4 text-center`}>
        <p role="status" className="text-balance text-xl font-semibold leading-snug tracking-tight">{headline}</p>
        <p className="text-balance text-sm text-ink-muted">{line}</p>
        <button type="button" onClick={play} className={button}>Play it again</button>
      </div>
    </Frame>
  );
}

/** The reader's typing played to a rule, or to the reader, who decides when to speak. */
function useScene(take: Take, orders?: { news: number; at: number }[]) {
  const [scene, setScene] = useState<Scene>(SCENE);
  const [on, setOn] = useState(false);
  const over = scene.over;

  useEffect(() => {
    if (!on || over) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      setScene((s) => step(s, dt, take, Math.min(1, take.end / 9), orders));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on, over, take, orders]);

  return {
    scene,
    on,
    say: () => setScene((s) => interrupt(s)),
    start: () => {
      setScene(SCENE);
      setOn(true);
    },
    reset: () => {
      setScene(SCENE);
      setOn(false);
    },
  };
}

function SceneBox({ take, scene, on }: { take: Take; scene: Scene; on: boolean }) {
  const text = textAt(take, scene.t);
  const shown = scene.left >= 0 ? text.slice(0, Math.ceil(scene.left)) : text;
  const last = scene.said.at(-1);
  const banner = last && (scene.hold > 0 || told(scene, SAM)) ? NEWS[last.news] : undefined;
  const sent = scene.over && !told(scene, SAM);
  return (
    <Box banner={banner}>
      <Written text={on ? shown : ""} caret={on && !scene.over && scene.hold === 0} />
      <p className="h-5 text-right text-sm text-ink-muted">{sent ? "Sent." : scene.over ? "Not sent." : ""}</p>
    </Box>
  );
}

function verdict(scene: Scene, take: Take): [string, string] {
  const sam = scene.said.find((one) => one.news === SAM);
  const extra = scene.said.filter((one) => one.news !== SAM).map((one) => (one.news ? "the rain" : "a parcel"));
  if (!sam) return ["They sent it. Sam isn’t coming.", extra.length ? `You did mention ${extra.join(" and ")}.` : "You were waiting for a good moment."];
  if (extra.length === 2) return ["A parcel, the rain, then Sam.", "Congratulations, you’ve been muted."];
  if (extra.length) return ["Sam got through.", `So did ${extra[0]}, which could have waited.`];
  const word = cutWord(take, sam.at);
  return ["One interruption, and the right one.", word ? `Halfway through “${word}”. Rude, and correct.` : "Between words, too. Show-off."];
}

/** Sides swapped: the reader holds the news and picks the moment. */
export function SwapSides() {
  const real = useTake();
  const take = useMemo(() => undisturbed(real), [real]);
  const { scene, on, say, start } = useScene(take);
  const [headline, line] = scene.over ? verdict(scene, take) : ["", ""];
  const held = scene.hand < 0 ? null : NEWS[scene.hand];

  return (
    <Frame caption={take.auto ? "Our typist’s message, without the interruptions." : "Your message, typed your way, without the interruptions."}>
      <SceneBox take={take} scene={scene} on={on} />
      <div className={`${stage} flex min-h-44 flex-col items-center justify-center gap-3 px-4 py-4 text-center`}>
        <div role="status" className="space-y-2">
          {!on && <p className="text-sm text-ink-muted">You’re the assistant now.</p>}
          {on && !scene.over && (
            <>
              <p className={mono}>{held ? "you know something they don’t" : "nothing to report"}</p>
              <p className="min-h-6 text-[15px] font-medium">{held}</p>
            </>
          )}
          {scene.over && (
            <>
              <p className="text-balance text-xl font-semibold leading-snug tracking-tight">{headline}</p>
              <p className="text-balance text-sm text-ink-muted">{line}</p>
            </>
          )}
        </div>
        {!on || scene.over ? (
          <button type="button" onClick={start} className={scene.over ? button : main}>{scene.over ? "Try again" : "Start typing"}</button>
        ) : (
          <button type="button" aria-disabled={!held || scene.hold > 0} onClick={say} className={`${main} w-full max-w-xs`}>Interrupt</button>
        )}
      </div>
    </Frame>
  );
}

/** The same typing again, with a rule doing the choosing. */
export function Rules() {
  const real = useTake();
  const take = useMemo(() => undisturbed(real), [real]);
  const [rule, setRule] = useState<Rule>("pause");
  const orders = useMemo(() => plan(rule, take), [rule, take]);
  const { scene, on, start, reset } = useScene(take, orders);
  const heard = told(scene, SAM);
  const who = take.auto ? "our typist" : "you";

  let result = "";
  if (scene.over) {
    if (rule === "matters") result = `One message${cutWord(take, scene.said[0]?.at ?? 0) ? ", mid-word" : ""}. You’d forgive that one.`;
    else if (heard) result = "Sam got through, after waiting in line behind the small stuff.";
    else if (scene.said.length) result = "Sam cancelled. The only pauses went to smaller news.";
    else result = `Without the interruptions, ${who} never paused long enough. It said nothing, and Sam isn’t coming.`;
  }

  return (
    <Frame caption={`A pause means ${PAUSE} seconds without a key. It tells the news in the order it arrived.`}>
      <SceneBox take={take} scene={scene} on={on} />
      <div className={`${stage} flex min-h-48 flex-col justify-between gap-4 px-4 py-4`}>
        <Choice
          label="It speaks"
          value={rule}
          onChange={(value) => {
            setRule(value);
            reset();
          }}
          options={[
            { value: "pause", label: "When you pause" },
            { value: "matters", label: "Only if it matters" },
          ]}
        />
        <p role="status" className="text-balance text-center text-lg font-semibold leading-snug tracking-tight">{result}</p>
        <button type="button" onClick={start} disabled={on && !scene.over} className={`${button} mx-auto`}>
          {scene.over ? "Run it again" : "Run it"}
        </button>
      </div>
    </Frame>
  );
}
