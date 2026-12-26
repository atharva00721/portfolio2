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
      title: "Ask less, show more",
      body: `The tempting fix is another warning, which is just another thing to press through.

What helps is asking less. Something that can be put back, like a hold on your own calendar, can simply be done and reported. Keep the question for things you can’t take back, and put the number of people where the eye lands. A question that turns up once a week gets read.`,
    },
    {
      title: "The card that grew",
      body: `There’s a sneakier version. Assistants don’t always know the whole job when they ask. Say yes to this one.`,
      visual: "lateline",
    },
    {
      title: "What a yes is for",
      body: `In the sales assistant I work on, a yes covers what was on the card. Anything that turns up afterwards waits for its own, and a card left alone eventually runs out rather than sitting there armed.

It costs something. You get asked twice where once would have done, and every extra question nudges you back towards pressing without looking. I don’t know a setting that fixes both. I’d rather be asked twice about two things than once about something I never saw.

It’s the next problem after [It said done](/notes/it-said-done), where the assistant learned to wait for your yes.`,
    },
    {
      title: "One more",
      body: `Something will ask you to confirm today. Read the number.`,
    },
  ],
  references: [
    {
      label: "Nielsen Norman Group · Confirmation dialogs can prevent user errors (if not overused)",
      url: "https://www.nngroup.com/articles/confirmation-dialog/",
    },
  ],
};
