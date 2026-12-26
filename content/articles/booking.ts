import type { Note } from "@/types";

export const booking: Note = {
  slug: "missing-booking-response",
  project: "yaan",
  topic: "Mobile engineering",
  title: "When a booking succeeds but the reply gets lost",
  summary:
    "A phone loses signal just after the rider taps Book. What can the app safely tell them, and what should happen when they tap again?",
  sections: [
    {
      title: "Do I have a ride?",
      body: `A phone on a bad connection struggles with that question. A timeout only says the app stopped *waiting*. It says very little about the other end.

The two cases below look the same to the rider. The server has very different stories to tell.`,
      visual: "retry",
    },
    {
      title: "Give the intention an identity",
      formula: ["same details", "=", "same key"],
      body: `I still disable the button while a request is in flight. It catches a double tap. It stops helping the moment a timeout turns the button back on.

In Yaan's mobile confirmation flow, a retry with unchanged booking details reuses an idempotency key. I think of it as a reference for one attempt to arrange one ride. If the rider changes the time or destination, it needs a new one, or the app would seem to ignore the edit.`,
      code: {
        label: "TypeScript · one confirmation screen",
        source: `type Attempt = { details: string, key: string }

function prepare(details: string, prior?: Attempt): Attempt {
  if (prior?.details === details) return prior
  return { details, key: crypto.randomUUID() }
}

const first = prepare("station / 10:00")
const retry = prepare("station / 10:00", first)
const edit  = prepare("station / 11:00", first)`,
      },
    },
    {
      title: "What the little function leaves out",
      body: `The short strings stand in for the booking fields. I'd include everything that changes what is being asked for, and leave out presentation, so a reformatted date doesn't become a new trip.

On the server I'd scope the key to the signed-in rider, reserve it atomically and tie it to the booking. I'd reject a reused key with different details. And since a screen variable dies with the app, the next launch should check the rider's trip list.`,
    },
    {
      title: "What I would put under the button",
      body: `While the result is unknown: "Checking whether we received your request", with the route and time still on screen. Once I can find the booking, its real status.

On Yaan that matters, because staff still approve and assign each request. "Your cab is confirmed" would get ahead of the dispatcher.`,
      quote: "Received is not the same as confirmed.",
    },
    {
      title: "Cut the connection at the worst moment",
      body: `The test I care about lets the server save a ride, then drops the response. Retry, and check both the rider's trips and the dispatcher's queue for one booking.

Then drop the request before it arrives. The retry must still create the ride. Counting button clicks would miss both.`,
    },
  ],
  references: [
    {
      label: "Stripe API · An example of an idempotent request contract",
      url: "https://docs.stripe.com/api/idempotent_requests",
    },
  ],
};
