import type { Note } from "@/types";

export const interrupt: Note = {
  slug: "can-i-interrupt",
  topic: "Building AI",
  title: "Can I interrupt?",
  summary: "Send one short text. Something will try to help.",
  sections: [
    {
      title: "Text Sam",
      body: `You’re running late. Tell Sam why, and press Send.`,
      visual: "compose",
    },
    {
      title: "Here’s what happened",
      body: `Every key, and every gap between them. Something was keeping count.`,
      visual: "replay",
    },
    {
      title: "Now you do the interrupting",
      body: `Same message, typed the same way. This time you’re the assistant. Things will come to you, including one Sam badly wants them to know. You choose whether to say anything, and when.`,
      visual: "swap",
    },
    {
      title: "Everyone’s getting one",
      body: `For years an assistant was a box you typed into. If you didn’t type, it didn’t exist. This year that changed quickly. xAI says [Grok Bot](https://grok.com/news/introducing-grok-bot) gets more proactive over time, “picking up work before you need to ask”. Meta says [Muse](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent) “can make suggestions unprompted”. OpenAI’s [Dots](https://openai.com/index/introducing-dots/) can [research in the background](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot) and suggest ways to help.

Getting an assistant to speak first is not much work. You wake it up now and then, show it what’s changed and ask if there’s anything to say. There always is. You’ve just done the harder job, which is picking the moment.`,
    },
    {
      title: "So make it wait",
      body: `The polite rule is to wait for a pause. It’s what you’d tell a new colleague. Run your message again with that rule, then with a ruder one.`,
      visual: "rules",
    },
    {
      title: "Waiting isn’t free",
      body: `A pause is a good moment to speak. It can’t tell you *whether* to. Small news uses up the gaps, and someone who types in one breath never leaves one.

So the question that matters comes first: is this worth saying at all? At work I help build an assistant for sales teams, and it isn’t allowed to pipe up just because nothing has happened. A customer going quiet feels like news. On its own, it isn’t. Settle that first, then wait for the pause.

The catch is that somebody has to decide what matters, in advance, for a person they’ve never watched type. They will sometimes be wrong. When the rule is too strict you never find out, because nobody complains about the message they didn’t get.`,
    },
    {
      title: "Later today",
      body: `Something will slide down over a half-written message today. Notice which word you were on.`,
    },
  ],
  references: [
    { label: "xAI · Introducing Grok Bot", url: "https://grok.com/news/introducing-grok-bot" },
    { label: "Meta · Introducing Muse", url: "https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent" },
    { label: "OpenAI · Introducing Dots", url: "https://openai.com/index/introducing-dots/" },
  ],
};
