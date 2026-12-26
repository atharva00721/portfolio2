import type { Note } from "@/types";

export const done: Note = {
  slug: "the-assistant-said-done",
  topic: "Building AI",
  title: "The assistant said “Done!”",
  summary: "You asked it for a reminder and it cheerfully agreed. Now find the reminder.",
  sections: [
    {
      title: "Ask it for something small",
      body: `This is an assistant for a sales team. It’s keen. Go on, give it a job.`,
      visual: "remind",
    },
    {
      title: "It really did do it",
      body: `That’s the annoying part. It heard you, made a reminder, and told you so. The reminder was just in a place only the assistant could see.

I work on an assistant like this at Morphic. It looks after deals, tasks and meetings, and we first built it on top of [Hermes](https://github.com/NousResearch/hermes-agent), an open-source agent from Nous Research. Hermes is good. It comes with its own way of scheduling things, which is exactly what you’d want if Hermes were the whole product.

Ours already had a place for reminders. So “every Monday” had two homes, and one day the assistant picked the other one.`,
      quote: "It wasn’t confused about Monday. It was confused about whose Monday.",
    },
    {
      title: "Two notebooks",
      body: `Reminders were only one case. Hermes kept its own conversations, its own list of tools and its own settings. We kept ours. Most of the time they agreed.

Here are two assistants. One copied your settings into its own notebook this morning. The other keeps no notebook and looks at yours every time. Change what they call you.`,
      visual: "notebooks",
    },
    {
      title: "Held on with tape",
      body: `You can keep two notebooks in step. You write a bit of code that copies one into the other. Then another bit for the case that one missed.

Some of ours reached inside Hermes and swapped its parts while it ran. These are called \`monkeypatches\`, and we had more than twenty. Each one was reasonable on the day. Each one also assumed the inside of somebody else’s program would stay where it was.

Then that program gets an update, as good programs do.`,
      visual: "tape",
      formula: ["nothing breaks", "=", "every patch survives", "×", "every update"],
    },
    {
      title: "Your turn to decide",
      body: `Something had to change, and there was no shortage of ideas. These were all real options for us. Pick the one you’d go for.`,
      visual: "options",
    },
    {
      title: "One notebook",
      body: `Our own first plan was to *keep* Hermes and throw out most of what we’d piled on top. A lot of the mess was ours, after all. Then we went further and rebuilt the core.

The main idea fits in one line: there is one notebook, and it isn’t the assistant’s.

It starts each turn by reading what it needs. When it wants to change something, it writes down the change and a person says yes. If the assistant falls over halfway, nothing important was in its head.

And no, we didn’t write every bolt ourselves. The new one stands on [Pydantic AI](https://ai.pydantic.dev/), which talks to the model and runs the tools. It’s a library, so it does its bit and hands control back. The remembering stays with us.

We kept the old one around as a way back, and made a list of everything it could do. It’s very easy to forget a feature you never had to write.`,
      formula: ["read the notebook", "→", "suggest a change", "→", "you say yes"],
    },
    {
      title: "Then ours got one wrong",
      body: `New engine, no tape, one notebook. Time to feel clever. Your turn to be the assistant again: the boss has a question, and a tool has handed you a slip.`,
      visual: "zero",
    },
    {
      title: "A wrong answer is very fast",
      body: `This happened in our tests. The workspace had ten open deals. The tool didn’t recognise how they’d been set up, so it counted none, and said so *politely*.

One build of the assistant looked wonderfully quick. Part of the reason was that it believed the zero and stopped. Giving up early does marvels for your speed.

The fix wasn’t a cleverer model. We changed the slip. Now the tool has to say whether it found nothing or couldn’t look. Those are different sentences, and they’d both been written as \`0\`.`,
      quote: "“I found nothing” and “I couldn’t look” should never be the same number.",
    },
    {
      title: "So, should you build your own?",
      body: `Probably not first. Borrowing Hermes let us find out what our assistant needed to be, and you can’t design that from a chair.

I also can’t tell you ours is better than Hermes. We never raced them fairly. What I can say is that the bugs are now in code we can open and change, and that there’s nobody else to blame for them. Both of those are features. One of them stings.

I’d ask one question: who keeps the notebook? Borrow the engine, the model, the wheels. If the thing you borrowed starts keeping its own version of *your* truth, that’s the day to worry.

And when an assistant tells you “Done!”, smile, say thank you, and go and look.`,
    },
  ],
  references: [
    { label: "Nous Research · Hermes Agent", url: "https://github.com/NousResearch/hermes-agent" },
    { label: "Pydantic AI · Documentation", url: "https://ai.pydantic.dev/" },
    { label: "Anthropic · Building effective agents", url: "https://www.anthropic.com/engineering/building-effective-agents" },
  ],
};
