import type { Note } from "@/types";

export const robot: Note = {
  slug: "nobody-told-the-robot",
  topic: "Building AI",
  title: "Nobody told the robot",
  summary: "Move one appointment and watch a very helpful assistant get it wrong.",
  sections: [
    {
      title: "Your dentist can’t do 2pm",
      body: `This is your calendar, and this is your assistant. It’s tiny and it’s trying its best.`,
      visual: "dentist",
    },
    {
      title: "It wasn’t being stupid",
      body: `It read its note perfectly. The note was just old.

That’s the whole problem with giving an assistant its own copy of things. You change the real one, nobody tells the copy, and it goes on being helpful about a world that’s gone.`,
      quote: "It was right about this morning.",
    },
    {
      title: "We built one of these",
      body: `I work on an assistant at Morphic. It helps sales teams with their deals, tasks and meetings. We first built it on top of [Hermes](https://github.com/NousResearch/hermes-agent), an open-source assistant from Nous Research, and Hermes is good.

But it came with its own memory of conversations, its own settings, and its own list of reminders. We already had all of those. So there were two of everything.

One day somebody asked for a reminder every Monday. The assistant made one, in *its* list. Ours stayed empty.

We kept the two sides matching with small patches, more than twenty of them, stuck onto the inside of somebody else’s program. Every time that program got an update, any of them could come loose.`,
    },
    {
      title: "Keep borrowing, or build?",
      body: `Our first plan was to keep Hermes and clean up our own mess, because a lot of it *was* our mess. In the end we rebuilt the middle ourselves. This is what we were choosing between.`,
      visual: "tradeoffs",
    },
    {
      title: "What we did",
      body: `We threw the copy away, like you did with the robot’s.

The new assistant remembers nothing important by itself. Each time you ask, it looks at the real thing. If it wants to change something, it asks a person first.

Looking takes a moment longer than remembering. We decided that a slightly slow answer beats a quick one about this morning.

We didn’t build all of it, either. A library called [Pydantic AI](https://ai.pydantic.dev/) does the talking to the model. It just doesn’t get to keep a calendar.`,
      formula: ["look", "→", "suggest", "→", "you say yes"],
    },
    {
      title: "Then ours got one wrong",
      body: `No copies, no patches. We felt clever for a bit. Now you be the assistant: your boss has a question, a tool will hand you the answer, and you’re being timed.`,
      visual: "zero",
    },
    {
      title: "Zero can mean two things",
      body: `That happened in our tests. There were ten open deals. The tool couldn’t read them, so it counted none, and wrote down \`0\`.

“I found nothing” and “I couldn’t look” are very different, and it had the same answer for both. Now it has to say which one it means.`,
    },
    {
      title: "Before you build your own",
      body: `Borrow first. We learned what we needed by using someone else’s, and I can’t tell you ours is better than Hermes, because we never raced them fairly.

Just keep an eye on who’s holding the calendar. If your assistant starts keeping its own, sooner or later it’ll send you to the dentist at 2.`,
    },
  ],
  references: [
    { label: "Nous Research · Hermes Agent", url: "https://github.com/NousResearch/hermes-agent" },
    { label: "Pydantic AI · Documentation", url: "https://ai.pydantic.dev/" },
    { label: "Anthropic · Building effective agents", url: "https://www.anthropic.com/engineering/building-effective-agents" },
  ],
};
