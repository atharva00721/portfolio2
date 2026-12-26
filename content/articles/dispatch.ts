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
      body: `Imagine a dispatcher in Indore assigning a car to a station pickup from 10:00 to 10:40. At another desk, someone is arranging a trip to the airport from 10:30 to 11:00. Both have the schedule open. Both see a free car.

If you compare pickup times, everything looks fine. The requests start half an hour apart. Put the two trips on a timeline and you can see that the driver would have to leave the first passenger ten minutes early.

Yaan is a cab platform I built mostly solo for a client. For this example I’ve simplified the schedule to a single vehicle. Move the airport trip until the overlap disappears, then try adding a little time for the driver to get to the next pickup.`,
      visual: "schedule",
    },
    {
      title: "Decide what the time range means",
      body: `I find it useful to distinguish the passenger’s trip from the time the vehicle is occupied. A passenger could get out at 10:40 while the next pickup is fifteen minutes away. Storing a more precise arrival time won’t help if the schedule ignores that drive.

In the diagram, a reservation includes its start and excludes its end. That makes the boundary easy to reason about. With no transfer time, a trip ending at 10:40 and a trip starting at 10:40 fit together. Add fifteen minutes to the first block and the earliest valid pickup moves to 10:55.

This is a policy choice. In a real dispatch system I’d look at how the transfer is estimated, when that estimate can change, and what staff should do when a trip runs late. The database only sees the interval it was given.`,
    },
    {
      title: "Why a second availability check can still lose",
      body: `Suppose each app asks the server to check availability again when the dispatcher clicks Save. Request A checks, then request B checks. Both finish reading before either writes. Both can honestly report that the slot was free.

Yaan combines transactional locking with an overlap rule in PostgreSQL. Here’s a small, independent version of that last rule. You can run it in a scratch database with permission to install btree_gist.`,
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
      body: `Two active rows cannot have both the same car and overlapping time ranges. The equality operator compares vehicle IDs. The double ampersand checks whether two ranges have any instant in common. The condition on active rows lets a cancelled reservation stay in the history without occupying the car.

Try changing the second car to 8. That should succeed. Change it back to 7 and move the start to 10:40. That should succeed too. Those two small edits distinguish the scheduling rule from a blanket ban on simultaneous journeys or multiple trips per car.

There’s another useful boundary here. Vehicle availability and driver availability are separate questions. If two cars share a driver, the example above has no way to notice. I’d test the driver rule independently.`,
    },
    {
      title: "Give the dispatcher a way out",
      body: `For a concurrency test I’d use two database connections. Leave the first insert uncommitted, start the conflicting insert on the second connection, then commit the first. Repeat with a rollback. In the first run I expect a conflict. In the second, the waiting request should be able to take the slot.

At the interface, I’d keep the passenger, pickup and destination intact. Refresh the available cars and put the dispatcher back at the one decision that needs to change. “That car just became unavailable for 10:30” is much more useful than a blank form after a failed save.`,
    },
  ],
  references: [
    {
      label: "PostgreSQL · Constraints on ranges",
      url: "https://www.postgresql.org/docs/current/rangetypes.html#RANGETYPES-CONSTRAINT",
    },
  ],
};
