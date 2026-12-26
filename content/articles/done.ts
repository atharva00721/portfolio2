import type { Note } from "@/types";

export const done: Note = {
  slug: "it-said-done",
  topic: "Building AI",
  title: "It said done",
  summary: "Ask an assistant for one small thing. It’ll take you five seconds.",
  sections: [
    {
      title: "One small job",
      body: `This is an assistant. Ask it for something you’d actually forget.`,
      visual: "askonce",
    },
    {
      title: "That was easy",
      body: `I like this part. You said one sentence, and you didn’t have to open an app, find the plus button or pick a day from a tiny calendar. It’s the best argument there is for these things.

Anyway, here’s your reminders list.`,
      visual: "yourlist",
    },
    {
      title: "Where did it go?",
      body: `I’d have believed it too. It said done.

It wasn’t lying, either. It made the reminder, just as you asked, and put it in a list. There were two lists. This is the other one.`,
      visual: "itslist",
    },
    {
      title: "Two of everything",
      body: `I work on an assistant for sales teams, and this one happened to us. Somebody asked for a reminder every Monday. They got it, in a place they’d never look.

We had built ours on top of [Hermes](https://github.com/NousResearch/hermes-agent), an open-source assistant. It’s good, and it’s complete, and complete was the trouble. It came with its own reminders, its own settings and its own memory of every conversation. We already had all three.`,
    },
    {
      title: "Twenty-odd patches",
      body: `To keep the two sides matching, we wrote patches. They reached into Hermes and changed how it behaved while it was running, and each one relied on the inside of somebody else’s program staying put.

Have a go. Your reminder is still in the wrong list.`,
      visual: "patchit",
    },
    {
      title: "We didn’t keep it",
      body: `We nearly did. Our first written plan was to stay on Hermes and throw away most of what we’d added. It was a sensible plan. Hermes already did the hard parts, and plenty of the mess was ours.

But tidying up would have left us with fewer patches and the same two lists. Hermes worked. It didn’t fit, and keeping it fitting cost too much.

So we rebuilt the core around one rule: *the assistant doesn’t get a list*. It reads yours, suggests a change, and waits for you to say yes.

Same words as before. Watch the list this time.`,
      visual: "askagain",
    },
    {
      title: "What it costs",
      body: `You felt it. It was slower, and it asked you a question. A copy is quick because it doesn’t check, and checking is the part you wait for. We pay that every single time.

We also look after more of it ourselves now. When it breaks, nobody upstream is about to fix it. And I can’t tell you ours is better than Hermes, because we never raced them fairly.

We still borrow plenty. A library called [Pydantic AI](https://ai.pydantic.dev/) does the talking to the model, and I wouldn’t want to write that. If you’re deciding what to build, I’d borrow the part that talks and keep hold of the part that remembers.`,
    },
    {
      title: "Next time",
      body: `Something will tell you it’s done today. It’ll probably be right. I’d still have a look.`,
    },
  ],
  references: [
    { label: "Nous Research · Hermes Agent", url: "https://github.com/NousResearch/hermes-agent" },
    { label: "Pydantic AI · Documentation", url: "https://ai.pydantic.dev/" },
  ],
};
