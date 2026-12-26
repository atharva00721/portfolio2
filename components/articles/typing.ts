// A recording of somebody typing one text message, and the rules for talking over it.

/** Seconds since the first key, and the whole message after that key. */
export type Key = { t: number; text: string };
/** A message that landed on key number `key`, and when it left. */
export type Drop = { key: number; said: number; gone: number };
export type Take = { keys: Key[]; drops: Drop[]; end: number; auto?: boolean };

export const NEWS = ["Your parcel’s on the step.", "It’s started raining.", "Sam just cancelled."];
export const SAM = 2;
/** A gap this long is a pause. */
export const PAUSE = 0.8;
/** How far through the typing each piece of news turns up. */
const ARRIVES = [0.06, 0.3, 0.52];

const after = (take: Take, i: number) => (i + 1 < take.keys.length ? take.keys[i + 1].t : take.end);
const gap = (take: Take, i: number) => after(take, i) - take.keys[i].t;

export function textAt(take: Take, t: number) {
  let text = "";
  for (const key of take.keys) {
    if (key.t > t) break;
    text = key.text;
  }
  return text;
}

/** Shorten gaps to a limit, keeping everything that happened inside them in place. */
function squeeze(take: Take, limit: (i: number) => number): Take {
  const start: number[] = [0];
  take.keys.forEach((_, i) => start.push(start[i] + Math.min(gap(take, i), limit(i))));
  const move = (t: number) => {
    let i = 0;
    while (i + 1 < take.keys.length && take.keys[i + 1].t <= t) i++;
    const share = gap(take, i) > 0 ? Math.min(1, (t - take.keys[i].t) / gap(take, i)) : 0;
    return start[i] + share * (start[i + 1] - start[i]);
  };
  return {
    ...take,
    keys: take.keys.map((key, i) => ({ ...key, t: start[i] })),
    drops: take.drops.map((drop) => ({ ...drop, gone: move(drop.gone) })),
    end: start[take.keys.length],
  };
}

/** Nobody should have to rewatch themselves making tea. */
export const watchable = (take: Take) => squeeze(take, () => 4);

// It takes a moment to notice a message, so a few more keys often go by before the hands stop.
const NOTICE = 1.5;

/** For each interruption, the key they stopped after: the longest gap soon after it landed. Null if no key followed. */
export const pauses = (take: Take) =>
  take.drops.map((d) => {
    let best: number | null = null;
    for (let i = d.key; i + 1 < take.keys.length && take.keys[i].t - take.keys[d.key].t <= NOTICE; i++)
      if (best === null || gap(take, i) > gap(take, best)) best = i;
    return best;
  });

/** How long each one stopped them, in seconds. */
export const stops = (take: Take) => pauses(take).map((i) => (i === null ? null : gap(take, i)));

/** The same typing with the interruptions, and the pauses they caused, taken out. */
export function undisturbed(take: Take): Take {
  const caused = new Set(pauses(take));
  const gaps = take.keys.map((_, i) => gap(take, i)).filter((_, i) => !caused.has(i)).sort((a, b) => a - b);
  const usual = Math.min(0.4, gaps[Math.floor(gaps.length / 2)] ?? 0.2);
  return { ...squeeze(take, (i) => (caused.has(i) ? usual : 2)), drops: [] };
}

const letter = (c?: string) => !!c && /[\p{L}\p{N}’']/u.test(c);

/** The word they were in the middle of at this moment, or null if there wasn’t a worthwhile one. */
export function cutWord(take: Take, t: number) {
  const text = textAt(take, t);
  const next = take.keys.find((key) => key.t > t)?.text;
  if (!letter(text.at(-1)) || !next?.startsWith(text) || !letter(next[text.length])) return null;
  // Name the whole word, as they went on to finish it.
  const start = text.length - text.split(/\s/).at(-1)!.length;
  const word = next.slice(start).split(/\s/)[0];
  const whole = textAt(take, take.end).slice(start).split(/\s/)[0];
  const full = (whole.startsWith(word) ? whole : word).replace(/[^\p{L}\p{N}’'-]+$/u, "");
  return full.length >= 3 ? full : null;
}

export type Rule = "pause" | "matters";
type Said = { news: number; at: number };
export type Scene = {
  t: number;
  /** The latest news not yet said, or -1. */
  hand: number;
  said: Said[];
  /** Seconds the typist is still stopped for. */
  hold: number;
  /** Letters left once they start deleting a message nobody needs. */
  left: number;
  over: boolean;
};
export const SCENE: Scene = { t: 0, hand: -1, said: [], hold: 0, left: -1, over: false };
export const told = (s: Scene, news: number) => s.said.some((one) => one.news === news);

export function interrupt(s: Scene, news = s.hand): Scene {
  if (s.over || news < 0 || s.hold > 0 || told(s, news)) return s;
  return { ...s, hand: news === s.hand ? -1 : s.hand, said: [...s.said, { news, at: s.t }], hold: news === SAM ? 1.8 : 1.4 };
}

/** When each rule would speak. A pause carries one message, oldest first. */
export function plan(rule: Rule, take: Take): Said[] {
  const due = NEWS.map((_, news) => ({ news, at: ARRIVES[news] * take.end }));
  if (rule === "matters") return [due[SAM]];
  const out: Said[] = [];
  take.keys.forEach((key, i) => {
    if (i + 1 === take.keys.length || gap(take, i) < PAUSE) return;
    const at = key.t + PAUSE * 0.9;
    const next = due.find((one) => one.at <= at && !out.some((o) => o.news === one.news));
    if (next) out.push({ news: next.news, at });
  });
  return out;
}

/** `rate` slows short messages down enough to follow. */
export function step(s: Scene, dt: number, take: Take, rate: number, orders?: Said[]): Scene {
  if (s.over) return s;
  if (s.hold > 0) return { ...s, hold: Math.max(0, s.hold - dt) };
  if (told(s, SAM)) {
    const left = (s.left < 0 ? textAt(take, s.t).length : s.left) - dt * 45;
    return left <= 0 ? { ...s, left: 0, over: true } : { ...s, left };
  }
  const t = Math.min(take.end, s.t + dt * rate);
  const arrived = ARRIVES.findLastIndex((share) => t >= share * take.end);
  const hand = arrived >= 0 && !told(s, arrived) ? arrived : -1;
  const next = { ...s, t, hand, over: t >= take.end };
  const order = orders?.find((one) => one.at <= t && !told(s, one.news));
  return order && !next.over ? interrupt(next, order.news) : next;
}

const LINE = "Running ten minutes late, sorry!";
/** Used when the reader would rather not type. */
export const DEFAULT_TAKE: Take = (() => {
  const keys: Key[] = [];
  const drops: Drop[] = [];
  let t = 0;
  for (let i = 0; i < LINE.length; i++) {
    keys.push({ t, text: LINE.slice(0, i + 1) });
    const hit = i === 5 || i === 18;
    if (hit) drops.push({ key: i, said: drops.length, gone: t + 1.3 });
    t += hit ? 1.7 : LINE[i] === "," ? 1 : 0.11 + ((i * 7) % 5) * 0.03;
  }
  return { keys, drops, end: t + 0.4, auto: true };
})();
