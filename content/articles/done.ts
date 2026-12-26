import type { Note } from "@/types";

export const done: Note = {
  slug: "the-assistant-said-done",
  topic: "Building AI",
  title: "The assistant said “Done!”",
  summary: "You asked it for a reminder and it cheerfully agreed. Now find the reminder.",
  sections: [
    {
      title: "Ask it for something small",
      body: `It’s Friday. You want to call Acme on Mondays, and you will forget. Luckily you have an assistant, and it’s very keen.`,
      visual: "office",
    },
    {
      title: "It really did do it",
      body: `That’s the annoying part. It heard you, made a reminder, and told you so. It rolled right past your board to do it.

I work on an assistant like this at Morphic. It looks after deals, tasks and meetings, and we first built it on top of [Hermes](https://github.com/NousResearch/hermes-agent), an open-source agent from Nous Research. Hermes is good. It comes with its own way of scheduling things, which is exactly what you’d want if Hermes were the whole product.

Ours already had a place for reminders. So “every Monday” had two homes, your board and the back room, and one day the assistant picked the back room.`,
      quote: "It wasn’t confused about Monday. It was confused about whose Monday.",
    },
    {
      title: "You’re the tape",
      body: `Reminders were only one case. Hermes kept its own conversations, its own list of tools and its own settings, and we kept ours. Two notebooks, and something had to keep them the same.

Today that’s you. The team writes in the notebook on the left. The assistant only ever reads its copy on the right. Tap a line on the right to copy it across before the boss asks about it.`,
      visual: "sync",
    },
    {
      title: "What the second day cost",
      body: `The second assistant wasn’t cleverer. It had nothing to be out of date *with*.

It did pay for it. Your assistant answered straight away. The other one had to go and look, every single time. That’s the trade: a copy is quick and sometimes wrong, and looking is right and always a bit slower.

We took slower, and then spent a lot of effort winning the time back. It looks up several things at once, and it remembers what it read a minute ago in the same chat.`,
      formula: ["a quick copy", "or", "a true answer"],
    },
    {
      title: "Held on with tape",
      body: `Nobody does your job by hand, of course. You write a bit of code that copies one notebook into the other. Then another bit for the case that one missed.

Some of ours reached inside Hermes and swapped its parts while it ran. These are called \`monkeypatches\`, and we had more than twenty. Each one was reasonable on the day. Each one also assumed the inside of somebody else’s program would stay where it was.

Then that program gets an update, as good programs do. Even if every patch has a 98% chance of surviving, twenty-two of them all make it through only 64% of the time.`,
    },
    {
      title: "When does borrowing stop being cheap?",
      body: `On day one, borrowing wins by miles. Somebody has already done the hard part. The bill comes later, a little for every place you’ve bent it.

So the question isn’t whether to borrow. It’s how much you need to *change*. Drag it up and watch the lines cross.`,
      visual: "crossover",
    },
    {
      title: "One notebook",
      body: `Our own first plan was to *keep* Hermes and throw out most of what we’d piled on top. A lot of the mess was ours, after all. Copying Hermes and owning it would have made us the parents of a large program we didn’t write. Starting from nothing meant spending the first stretch on retries and streaming.

So we rebuilt the middle and borrowed the edges.

The main idea fits in one line: there is one notebook, and it isn’t the assistant’s.

It starts each turn by reading what it needs. When it wants to change something, it writes down the change and a person says yes. If the assistant falls over halfway, nothing important was in its head.

And no, we didn’t write every bolt ourselves. The new one stands on [Pydantic AI](https://ai.pydantic.dev/), which talks to the model and runs the tools. It’s a library, so it does its bit and hands control back. The remembering stays with us.

We kept the old one around as a way back, and made a list of everything it could do. It’s very easy to forget a feature you never had to write.`,
      formula: ["read the notebook", "→", "suggest a change", "→", "you say yes"],
    },
    {
      title: "Then ours got one wrong",
      body: `New engine, no tape, one notebook. Time to feel clever. Now you’re the assistant. The boss has a question, there’s a tool that knows, and you’re being timed.`,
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

And when an assistant tells you “Done!”, smile, say thank you, and go and put the light on.`,
    },
  ],
  references: [
    { label: "Nous Research · Hermes Agent", url: "https://github.com/NousResearch/hermes-agent" },
    { label: "Pydantic AI · Documentation", url: "https://ai.pydantic.dev/" },
    { label: "Anthropic · Building effective agents", url: "https://www.anthropic.com/engineering/building-effective-agents" },
  ],
};
