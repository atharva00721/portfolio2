import type { Note } from "@/types";

export const press: Note = {
  slug: "press-once",
  project: "yaan",
  topic: "Waiting",
  title: "Please press this button once",
  summary: "It books you a cab. It takes a moment. That’s all you need to know.",
  sections: [
    {
      title: "Your cab",
      body: `Go ahead. Once is enough.`,
      visual: "press",
    },
    {
      title: "About what just happened",
      body: `The button worked the first time. It needed five seconds, and it didn’t think to mention that.

From where you’re sitting, a slow button and a broken button are the same button. Neither one moves. So if you pressed it again, you did the sensible thing, the thing people do to lifts and pedestrian crossings. You weren’t being impatient. You were asking a question.`,
      quote: "Did you hear me?",
    },
    {
      title: "Your clock against mine",
      body: `When a screen goes quiet, the only clock left is the one in your head. Let’s see how yours is running.

Hold the button. Let go when you think *three seconds* have passed. No counting under your breath.`,
      visual: "guess",
    },
    {
      title: "Now pick the fastest",
      body: `Three ways to book the same cab. Run each one, then tell me which felt quickest. Go with your gut.`,
      visual: "waits",
    },
    {
      title: "The airport that made people walk",
      body: `There’s a story about an airport where passengers kept complaining about the wait for their bags. The airport hired more handlers. The bags came faster. The complaints kept coming.

So it moved the arrival gates *further away*. Now people spent those minutes walking, and by the time they reached the carousel their bags were there. The complaints stopped.

I can’t find an original source for it, so treat it as a fable. I think it gets retold because everyone who hears it recognises themselves. A wait with something in it is a different thing from a wait with nothing in it.

The numbers behind this are older than the web. A tenth of a second feels instant. Up to about a second, you notice the delay but keep your train of thought. At around ten, your attention walks off without you. Jakob Nielsen published those limits in 1993, and pointed out that the advice had barely changed since 1968.

My button took five seconds. Long enough to doubt it, too short to go and make tea.`,
    },
    {
      title: "But people will still press twice",
      body: `Better words help. They don’t fix a train going into a tunnel. The phone sends your booking, the server saves it, and the reply never makes it back. You see an error. You press again. You’d be mad not to.

You could switch the button off after one press. That works until the app gives up waiting and has to switch it back on.

The trick I like is to stop fighting the second press and make it *harmless*. Think of a cloakroom. When you decide to book, your phone writes a number on a ticket. Every press after that hands over the same ticket. The server looks at it and says: I already have this one, here’s your cab.`,
      visual: "tickets",
      formula: ["one decision", "=", "one ticket", "=", "one cab"],
    },
    {
      title: "The boring name for it",
      body: `Engineers call the ticket an \`idempotency key\`, which is a dreadful name for something so considerate.

I used one in Yaan, a cab platform I built mostly solo. If a rider retries with the same details, the app reuses the same key. If they change the pickup time, they get a new one, because that’s a new decision and deserves its own cab.

That’s the part I find beautiful. The hard question was never about networks. It was: *when does a person mean the same thing twice?*`,
    },
    {
      title: "Once more, with feeling",
      body: `Same button. Same five seconds. I’ve only changed what it says and what it remembers.

This time, be as rude to it as you like.`,
      visual: "again",
    },
  ],
  references: [
    {
      label: "Nielsen Norman Group · Response times: the three important limits",
      url: "https://www.nngroup.com/articles/response-times-3-important-limits/",
    },
    {
      label: "Stripe · Idempotent requests",
      url: "https://docs.stripe.com/api/idempotent_requests",
    },
  ],
};
