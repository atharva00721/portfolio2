import type { Note } from "@/types";

export const interrupt: Note = {
  slug: "can-i-interrupt",
  topic: "Building AI",
  title: "Can I interrupt?",
  summary: "An assistant that speaks first. Turn it on and keep reading.",
  sections: [
    {
      title: "Say yes",
      body: `Pretend you sell coffee to offices. Acme and Bolt are two of your customers, and this assistant keeps an eye on both.

It normally waits to be asked. It would like not to.`,
      visual: "sayyes",
    },
    {
      title: "Everyone’s getting one",
      body: `For years an assistant was a box you typed into. If you didn’t type, it didn’t exist. This year that changed quickly.

[Grok Bot](https://grok.com/news/introducing-grok-bot) came out in August, and xAI says it gets more proactive over time, “picking up work before you need to ask”. [Muse](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent) followed in September. Meta says it “can make suggestions unprompted”. Three weeks later OpenAI launched [Dots](https://openai.com/index/introducing-dots/), which can [research in the background](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot) and suggest ways to help.

I like the idea. The most useful people I’ve worked with don’t wait to be asked either. They lean over and say “you’ve seen this, right?”, and I haven’t.`,
    },
    {
      title: "The easy half",
      body: `Getting an assistant to speak first is not much work. You wake it up every so often, show it what’s changed and ask if there’s anything to say.

There’s always something to say. Ask a language model whether it has anything to add and it will find something, politely, every time. It has no idea you’re in the middle of a paragraph.

A person leaning over your desk can see your face. They know they already told you about Bolt. They can see you’re on the phone. The assistant has none of that, so somebody has to write it down as rules.

All three companies have drawn a line around what their assistant may do without asking. Muse checks with you before it sends an email or buys something. Dots have built-in rules for when to ask. Grok Bot [offers first](https://docs.grok.com/grok-bot/initiative) and does the work once you say yes. Those rules cover what it may *do*. The switch up there was asking for something else: your attention.`,
    },
    {
      title: "How was your morning?",
      body: `Here’s everything it had for you.`,
      visual: "tally",
    },
    {
      title: "Three questions",
      body: `Nothing there was wrong, and none of it was a bug. But each dull one makes the next easier to swipe away, and Acme was fourth in the queue.

So before it speaks, make it answer for itself. Tick these one at a time.`,
      visual: "threequestions",
    },
    {
      title: "Silence isn’t news",
      body: `I work on an assistant for sales teams, and it goes through questions much like these. The first is the one I’d keep if I could only have one. “Bolt hasn’t replied” feels like news, but nothing happened. That’s what makes it so easy to send, and to send again tomorrow.

It also isn’t allowed to keep raising the same customer, however good its reasons sound. Some of those rules are older than the version I rebuilt, and they carried over. They read like they were written by somebody who’d been told about Bolt twice.`,
    },
    {
      title: "What it costs",
      body: `Dana opened your quote twice. That’s lovely, and you’d want to know, and those three questions hold it back with the rest.

A quiet assistant will miss things, and you won’t see it happen. Nobody complains about the message they never got. The noisy kind fails in front of you, so you can fix it. The quiet kind just looks calm.

I’d still pick quiet. A missed nice thing can go in a summary at the end of the week. Once you’ve learned to swipe without reading, nothing gets through, Acme included.`,
    },
    {
      title: "One more thing",
      body: `This is the switch from the top of the page.`,
      visual: "stillon",
    },
  ],
  references: [
    { label: "xAI · Introducing Grok Bot", url: "https://grok.com/news/introducing-grok-bot" },
    { label: "Meta · Introducing Muse", url: "https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent" },
    { label: "OpenAI · Introducing Dots", url: "https://openai.com/index/introducing-dots/" },
  ],
};
