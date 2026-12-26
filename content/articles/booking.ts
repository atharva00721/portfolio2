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
      title: "The rider has one question",
      body: `“Do I have a ride?” is a surprisingly difficult question for a phone to answer on a bad connection. A timeout tells the app that it stopped waiting. It tells the passenger very little about what happened at the other end.

On Yaan, there’s another detail. A rider submits a request and staff still have to approve and assign it. Even when the app knows the request exists, saying “Your cab is confirmed” would get ahead of the dispatcher.

I like to draw the conversation between the phone and server before naming any UI states. Change where the connection drops below. The rider sees the same silence in both cases, but the server has two very different stories to tell.`,
      visual: "retry",
    },
    {
      title: "Give the intention an identity",
      body: `The tempting fix is to disable the submit button while the request is in flight. I do want that guard. It catches a quick double tap. It also stops helping the moment the button becomes available again after a timeout.

In Yaan’s mobile confirmation flow, a retry with unchanged booking details reuses an idempotency key. Think of that key as a reference for one attempt to arrange a specific ride. The phone can send more than one message carrying that reference. The server can recognise that the messages belong together.

An important detail is when to replace it. If a passenger changes the pickup time, number of bags or destination, the old request may no longer describe the ride they want. Reusing the original result would make the app appear to ignore their edit. Here’s a small model of the decision.`,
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
      body: `The short strings stand in for a consistent representation of the booking fields. I’d include everything that changes the meaning of the request and leave out presentation details. A translated place label or a newly formatted date shouldn’t turn a retry into a new trip.

The server still has work to do. In a design like this I’d scope a key to the signed-in rider, reserve it atomically and associate it with the resulting booking. Two copies arriving together must agree on that result. I’d also reject a reused key carrying different details. That’s a useful signal that the client and server disagree.

A screen-local reference only lasts as long as that screen. If the app is killed, I’d want the next launch to reconcile outstanding requests with the rider’s trip list. I wouldn’t assume that a component variable survives a restart.`,
    },
    {
      title: "What I’d put under the button",
      body: `While the result is unknown I’d use “Checking whether we received your request” and keep the route and pickup time on screen. Once I can identify the booking, I can show the actual status, including “Waiting for approval.” A definite validation error gets its own path back to the field that needs fixing.

Editing an uncertain booking is a separate product decision. Generating a new key for the edited details doesn’t cancel a ride that might already exist. I’d surface the earlier request before accepting a replacement, especially when both trips are minutes apart.`,
    },
    {
      title: "Cut the connection at the worst possible time",
      body: `The test I care about allows the server to save a ride and then drops the response. Reconnect and retry with the same details. Check the rider’s trip list and the dispatcher’s queue. Both should point to the same single booking.

Now repeat with the request dropped before it reaches the server. The retry must still create the ride. A test that only counts button clicks would miss both of those cases. The thing the passenger cares about is what turns up on the schedule.`,
    },
  ],
  references: [
    {
      label: "Stripe API · An example of an idempotent request contract",
      url: "https://docs.stripe.com/api/idempotent_requests",
    },
  ],
};
