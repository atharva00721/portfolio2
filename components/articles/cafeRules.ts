// The café as plain rules, so both rounds run on the same arrivals and the same machine.

export type Mode = "wait" | "number";
export type Cafe = {
  t: number;
  /** Everyone still standing in line, with how long they have stood there. */
  line: { id: number; waited: number }[];
  arrived: number;
  /** Seconds until the person on the till is free. */
  busy: number;
  /** Orders the machine has been told about, and seconds left on the current one. */
  orders: number;
  brewing: number;
  made: number;
  served: number;
  left: number;
};

export const ROUND = 15;
export const BREW = 2.5;
export const PATIENCE = 5;
const GAP = 1.25;
const CUSTOMERS = 11;
const TILL = 0.3;

export const open: Cafe = { t: 0, line: [], arrived: 0, busy: 0, orders: 0, brewing: 0, made: 0, served: 0, left: 0 };

/** Take the first person in line. In "wait" the till is stuck until their coffee is done. */
export function serve(s: Cafe, mode: Mode): Cafe {
  if (s.busy > 0 || !s.line.length || s.t >= ROUND) return s;
  return { ...s, line: s.line.slice(1), served: s.served + 1, orders: s.orders + 1, busy: mode === "wait" ? BREW : TILL };
}

export function step(s: Cafe, dt: number): Cafe {
  if (s.t >= ROUND) return s;
  const t = Math.min(ROUND, s.t + dt);
  let { arrived, orders, brewing, made } = s;
  const line = s.line.map((c) => ({ ...c, waited: c.waited + dt }));
  while (arrived < CUSTOMERS && t >= 0.4 + arrived * GAP) line.push({ id: arrived++, waited: 0 });
  const stayed = line.filter((c) => c.waited < PATIENCE);

  if (brewing > 0) {
    brewing -= dt;
    if (brewing <= 1e-6) {
      brewing = 0;
      made++;
    }
  }
  if (brewing === 0 && orders > 0) {
    orders--;
    brewing = BREW;
  }
  return { ...s, t, line: stayed, arrived, orders, brewing, made, busy: Math.max(0, s.busy - dt), left: s.left + line.length - stayed.length };
}
