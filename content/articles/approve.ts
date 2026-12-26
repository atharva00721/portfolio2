import type { Note } from "@/types";

export const approve: Note = {
  slug: "you-just-approved-that",
  topic: "Building AI",
  title: "You just approved that",
  summary: "Call in sick. An assistant will handle it. All you have to do is say yes.",
  sections: [
    {
      title: "Calling in sick",
      body: `You’re ill, so keep it short. The assistant will do the rest and check with you as it goes.`,
      visual: "morning",
    },
    {
      title: "It did ask",
      body: `Give it its due. Nothing happened behind your back. It showed you the words, said who would get them, and waited.

The trouble is the three cards before. They were ordinary, and they taught your thumb where Yes lives. By the fourth, plenty of people aren’t reading a question any more. You’ve done the same to cookie banners and terms of service, and so has everyone I know.

“Ask before acting” sounds like a safety feature. It only works while you’re still reading.`,
    },
    {
      title: "What happens when it asks",
      body: `A language model can’t send anything by itself. It writes out a request: the name of a tool and what to put in it. An ordinary program reads that request and decides what to do with it.

When the tool is one that needs a person, the program saves where it got to and stops. Your yes picks the run back up. OpenAI’s Agents SDK, for one, can [pause a run like this](https://openai.github.io/openai-agents-python/human_in_the_loop/) and resume it later. The [Model Context Protocol](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), a common way of plugging tools in, says there should always be a person able to say no.`,
      visual: "pause",
    },
    {
      title: "Which ones should ask",
      body: `The tempting fix for a careless yes is another warning, which is just another thing to press through. What helps is asking less.

Sort each step by two things: can it be taken back, and who else sees it if it’s wrong. The first decides whether to ask: what can be put back can simply be done. The second decides how much to say, from nothing at all to the number of people about to read it. A question still means something when it only turns up for the rest.`,
      visual: "risk",
    },
    {
      title: "The card that grew",
      body: `There’s a sneakier version. Assistants don’t always know the whole job when they ask. Say yes to this one.`,
      visual: "lateline",
    },
    {
      title: "What a yes is for",
      body: `The card grew because the yes was attached to the wrong thing. “Calling in sick” can mean anything by the time it’s finished. A named tool with its exact inputs can’t. Tie the yes to that, and anything new has to ask again.

In the sales assistant I work on, a yes covers what was on the card. Anything that turns up afterwards waits for its own, and a card left alone eventually runs out rather than sitting there armed.

It costs something. You get asked twice where once would have done, and every extra question nudges you back towards pressing without looking. I don’t know a setting that fixes both. I’d rather be asked twice about two things than once about something I never saw.

It’s the next problem after [It said done](/notes/it-said-done), where the assistant learned to wait for your yes.`,
      visual: "bind",
    },
    {
      title: "One more",
      body: `Something will ask you to confirm today. Read the number.`,
    },
  ],
  references: [
    { label: "Model Context Protocol · Tools", url: "https://modelcontextprotocol.io/specification/2026-07-28/server/tools" },
    { label: "OpenAI Agents SDK · Human-in-the-loop", url: "https://openai.github.io/openai-agents-python/human_in_the_loop/" },
    {
      label: "Nielsen Norman Group · Confirmation dialogs can prevent user errors (if not overused)",
      url: "https://www.nngroup.com/articles/confirmation-dialog/",
    },
  ],
};
