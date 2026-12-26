// The town, the reader's drive through it, and what a map can work out from a few pings.
// Units are metres. Time is in seconds.

export type Point = { x: number; y: number };
/** Where the cab really was, sampled at every frame of the drive. */
export type Drive = { t: number; x: number; y: number }[];

export const COLS = [30, 130, 230, 330];
export const ROWS = [30, 110, 190];
export const START: Point = { x: 30, y: 190 };
export const HOME: Point = { x: 330, y: 30 };
export const SPEED = 80;

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const lerp = (a: Point, b: Point, k: number): Point => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const nearest = (lines: number[], v: number) => lines.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

/** Move up to `step` metres towards `goal` without leaving the roads. */
export function steer(at: Point, goal: Point, step: number): Point {
  const { x, y } = snap(goal);
  const pos = { x: at.x, y: at.y };
  let left = step;
  // One frame can use up the road before a crossing and turn on it.
  for (let i = 0; i < 3 && left > 0.01; i++) {
    const dx = x - pos.x;
    const dy = y - pos.y;
    const onRow = ROWS.includes(pos.y);
    const onCol = COLS.includes(pos.x);
    const alongRow = onRow && (!onCol || Math.abs(dx) >= Math.abs(dy));
    const axis = alongRow ? "x" : "y";
    const lines = alongRow ? COLS : ROWS;
    const want = alongRow ? dx : dy;
    const across = alongRow ? dy : dx;
    if (Math.abs(want) < 0.5 && Math.abs(across) < 8) break;

    // With the goal off to one side, aim for the crossing nearest to it.
    const stop = Math.abs(across) > 8 ? nearest(lines, axis === "x" ? x : y) : axis === "x" ? x : y;
    const go = stop - pos[axis];
    if (Math.abs(go) < 0.01) break;
    const next = lines.filter((l) => (go > 0 ? l > pos[axis] + 0.01 : l < pos[axis] - 0.01));
    const crossing = next.length ? (go > 0 ? Math.min(...next) : Math.max(...next)) : stop;
    const reach = Math.min(Math.abs(go), Math.abs(crossing - pos[axis]), left);
    pos[axis] += Math.sign(go) * reach;
    if (Math.abs(pos[axis] - crossing) < 0.01) pos[axis] = crossing;
    left -= reach;
  }
  return pos;
}

/** A drive for anyone who would rather not. Four corners, so there is something to get wrong. */
const ROUTE: Point[] = [START, { x: 130, y: 190 }, { x: 130, y: 110 }, { x: 230, y: 110 }, { x: 230, y: 30 }, HOME];
export function autopilot(t: number): Point {
  let left = t * SPEED;
  for (let i = 1; i < ROUTE.length; i++) {
    const leg = distance(ROUTE[i - 1], ROUTE[i]);
    if (left <= leg) return lerp(ROUTE[i - 1], ROUTE[i], left / leg);
    left -= leg;
  }
  return HOME;
}
export const DEFAULT_DRIVE: Drive = Array.from({ length: 181 }, (_, i) => ({ t: i / 30, ...autopilot(i / 30) }));

export const duration = (drive: Drive) => drive[drive.length - 1].t;
export const length = (drive: Drive) => drive.reduce((sum, p, i) => (i ? sum + distance(drive[i - 1], p) : 0), 0);

/** When a map catches up with the parked cab. Phones keep sending dots after you arrive. */
export const settled = (drive: Drive, every: number) => (Math.ceil(duration(drive) / every - 1e-6) + 1) * every;

/** Where the cab really is at time t. */
export function real(drive: Drive, t: number): Point {
  if (t <= 0) return drive[0];
  if (t >= duration(drive)) return drive[drive.length - 1];
  let low = 0;
  let i = drive.length - 1;
  while (i - low > 1) {
    const mid = (low + i) >> 1;
    if (drive[mid].t < t) low = mid;
    else i = mid;
  }
  const a = drive[i - 1];
  const b = drive[i];
  return lerp(a, b, (t - a.t) / (b.t - a.t || 1));
}

/** What the phone has reported by time t: one position every `every` seconds. */
export function pings(drive: Drive, t: number, every: number): Point[] {
  return Array.from({ length: Math.floor(t / every + 1e-6) + 1 }, (_, i) => real(drive, i * every));
}

/** The last two pings, and how far we are towards the next one. */
function latest(drive: Drive, t: number, every: number) {
  const n = Math.floor(t / every + 1e-6);
  return { a: real(drive, (n - 1) * every), b: real(drive, n * every), k: Math.max(0, t / every - n) };
}

/** Draw the last ping and nothing else. */
export const jump = (drive: Drive, t: number, every: number) => latest(drive, t, every).b;

/** Slide from the previous ping to the last one. Always one ping behind. */
export function glide(drive: Drive, t: number, every: number): Point {
  const { a, b, k } = latest(drive, t, every);
  return lerp(a, b, k);
}

/** Carry on from the last ping in the direction the cab was heading. */
export function guess(drive: Drive, t: number, every: number): Point {
  const { a, b, k } = latest(drive, t, every);
  const p = lerp(a, b, 1 + k);
  return { x: Math.min(350, Math.max(10, p.x)), y: Math.min(210, Math.max(10, p.y)) };
}

/** The nearest spot on any road. */
export function snap(p: Point): Point {
  const x = nearest(COLS, p.x);
  const y = nearest(ROWS, p.y);
  return Math.abs(x - p.x) < Math.abs(y - p.y)
    ? { x, y: Math.min(ROWS[ROWS.length - 1], Math.max(ROWS[0], p.y)) }
    : { x: Math.min(COLS[COLS.length - 1], Math.max(COLS[0], p.x)), y };
}

/** The road is 14 m wide. Past that, you are in somebody's kitchen. */
export const inBuilding = (p: Point) => distance(p, snap(p)) > 8;

type Locate = (drive: Drive, t: number, every: number) => Point;
/** Average distance from the real cab, and how many separate buildings the drawn one enters. */
export function judge(drive: Drive, every: number, locate: Locate) {
  const end = duration(drive);
  let off = 0;
  let n = 0;
  let houses = 0;
  let inside = false;
  for (let t = 0; t <= end; t += 1 / 30) {
    const p = locate(drive, t, every);
    off += distance(p, real(drive, t));
    n++;
    const now = inBuilding(p);
    if (now && !inside) houses++;
    inside = now;
  }
  return { off: Math.round(off / n), houses };
}
