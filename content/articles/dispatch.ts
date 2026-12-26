import type { Note } from "@/types";

export const dispatch: Note = {
  slug: "double-booking",
  project: "yaan",
  topic: "PostgreSQL",
  title: "What if two dispatchers pick the same car?",
  summary:
    "A schedule can be accurate when it loads and wrong by the time you press Save. Here’s where I draw the line between a helpful interface and a database guarantee.",
  sections: [
    {
      title: "The ten minutes that matter",
      body: `Imagine a dispatcher in Indore giving a car a station pickup from 10:00 to 10:40. At another desk, someone is giving the same car an airport trip from 10:30 to 11:00. Both see it free.

The pickup times are half an hour apart, so they look fine. The *trips* are not. I built Yaan, a cab platform, mostly solo for a client. Here it is cut down to one car.`,
      visual: "schedule",
    },
    {
      title: "Decide what the time range means",
      body: `I separate the passenger's trip from the time the car is busy. A passenger can get out at 10:40 while the next pickup is fifteen minutes away.

In the diagram a reservation includes its start and excludes its end, so a trip ending at 10:40 and one starting at 10:40 fit together. Add the fifteen minutes and the earliest pickup moves to 10:55. That buffer is a policy choice. The database only sees the interval it was given.`,
    },
    {
      title: "Checking twice can still lose",
      body: `Suppose the server checks availability again on Save. Request A checks, then request B checks, and both finish reading before either writes. Both can honestly report that the slot was free.

Yaan combines transactional locking with an overlap rule in PostgreSQL. This is a small, independent version of the rule, for a scratch database where you can install \`btree_gist\`.`,
      quote: "A check tells me what was true. A constraint decides what can be written.",
      code: {
        label: "SQL · simplified example",
        source: `CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TEMP TABLE slots (
  car integer NOT NULL,
  occupied tstzrange NOT NULL CHECK (NOT isempty(occupied)),
  active boolean NOT NULL DEFAULT true,
  EXCLUDE USING gist (
    car WITH =,
    occupied WITH &&
  ) WHERE (active)
);

INSERT INTO slots (car, occupied) VALUES
  (7, '[2026-12-02 10:00+05:30,2026-12-02 10:40+05:30)');

-- Same car, ten minutes in common. Expect a conflict.
INSERT INTO slots (car, occupied) VALUES
  (7, '[2026-12-02 10:30+05:30,2026-12-02 11:00+05:30)');`,
      },
    },
    {
      title: "Read the constraint as a sentence",
      formula: ["conflict", "=", "same car", "+", "overlapping time"],
      body: `Two active rows cannot have both the same car and overlapping times. A cancelled reservation can stay in the history without occupying the car.

Change the second car to 8 and the insert succeeds. Keep it on 7 and start at 10:40 and it succeeds too. Drivers are a separate question. If two cars share one, this rule has no way to notice.`,
    },
    {
      title: "Give the dispatcher a way out",
      body: `I'd test this with two database connections. Leave the first insert uncommitted, start the conflicting one, then commit. I expect a conflict. Roll the first back instead and the waiting one should get the slot.

On screen I'd keep the passenger, pickup and destination, refresh the free cars, and say "That car just became unavailable for 10:30". A blank form after a failed save is no help.`,
    },
  ],
  references: [
    {
      label: "PostgreSQL · Constraints on ranges",
      url: "https://www.postgresql.org/docs/current/rangetypes.html#RANGETYPES-CONSTRAINT",
    },
  ],
};
