import type { Note } from "@/types";

export const booking: Note = {
  slug: "missing-booking-response",
  project: "yaan",
  topic: "Mobile engineering",
  title: "When a booking succeeds but the reply gets lost",
  summary:
    "A phone loses signal just after the rider taps Book. What can the app safely tell them, and how does it find out what really happened?",
  sections: [
    {
      title: "Do I have a ride?",
      body: `You tap Book, the signal goes, and after a while the app gives up. A timeout only tells you that the phone stopped *waiting*. It says nothing about the other end.

The two cases below look identical to the rider. In one of them, a ride is already sitting in the dispatcher's queue.`,
      visual: "retry",
    },
    {
      title: "Not everyone presses again",
      body: `In Yaan, a retry with unchanged details carries the same key, so the server can recognise it. I wrote about that half in [Please press this button once](/notes/press-once).

It only helps if the rider presses again. Some will lock the phone and hope. Some will ring the office. The app should be able to find out what happened without being asked twice.`,
    },
    {
      title: "Look before you ask again",
      formula: ["not found", "≠", "not booked"],
      body: `When the connection returns, I'd look for the attempt in the rider's trips first. If it's there, show it.

If it isn't, that proves less than it seems to. The first request may still be on its way. So the app sends the booking again with the *same key*, and whichever request arrives second finds the first one's ride.`,
      code: {
        label: "TypeScript · a sketch of coming back online",
        source: `async function recover(attempt: Attempt) {
  const trips = await fetchTrips()
  const trip = trips.find((t) => t.key === attempt.key)
  if (trip) return trip

  // Missing, or still on its way. The key makes this safe.
  return book(attempt.details, attempt.key)
}`,
      },
    },
    {
      title: "The app can disappear too",
      body: `A phone can close the app while it waits, and anything held only by the screen goes with it. I'd save the attempt to the device *before* sending it, and clear it once the server gives a definite answer.

Age matters as well. If the app reopens the next morning, a pickup for last night shouldn't be sent again. Look it up, then let the rider decide.`,
    },
    {
      title: "What I would put under the button",
      body: `While the result is unknown: "Checking whether we received your request", with the route and time still on screen. Once I can find the booking, its real status.

On Yaan that matters, because staff still approve and assign each request. "Your cab is confirmed" would get ahead of the dispatcher.`,
      quote: "Received is not the same as confirmed.",
    },
    {
      title: "Cut the connection at the worst moment",
      body: `The test I care about lets the server save a ride, drops the response, then closes the app. Reopen it, and check both the rider's trips and the dispatcher's queue for one booking.

Then drop the request before it arrives. This time recovery must still create the ride. Counting button presses would miss both.`,
    },
  ],
  references: [
    {
      label: "Stripe API · An example of an idempotent request contract",
      url: "https://docs.stripe.com/api/idempotent_requests",
    },
  ],
};
