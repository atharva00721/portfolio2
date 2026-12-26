import type { Note } from "@/types";

export const bot: Note = {
  slug: "you-are-the-chatbot",
  project: "codebased",
  topic: "AI",
  title: "You’re the chatbot now",
  summary: "Congratulations on the new job. It’s a bike shop, you start immediately, and you’ve been given one note per question.",
  sections: [
    {
      title: "Your first shift",
      body: `Four customers. For each one you get a single note from the back office, and you have to say *something*. They’ll rate you.`,
      visual: "shift",
    },
    {
      title: "Sounding sure is free",
      body: `Notice what the customers liked. They can’t see your note, so they can’t tell an answer you read from one you made up. They can only hear how sure you sound.

That’s the position a language model is in all day. It’s very good at the next sensible sentence, and “I can’t see Sunday’s hours” is rarely the most satisfying one. So it says ten till four.

It isn’t lying, exactly. It’s doing what you were tempted to do in question two.`,
      quote: "A wrong answer and a right one arrive in the same tone of voice.",
    },
    {
      title: "Now you may use the filing cabinet",
      body: `Most chatbots that know about *your* stuff work like this: before answering, something goes and fetches a few pages, and the model reads those and nothing else. The fetching is called \`retrieval\`.

A customer asks: “Can I return a bike I’ve ridden once?” You have time to read two pages.`,
      visual: "cabinet",
    },
    {
      title: "The word isn’t the answer",
      body: `The page that says “return” the most is a birthday poster. The page that settles it never says “return” at all. You only find it because another page *points* to it.

This is the problem Codebased, my tool for asking questions about code, is built around. Ask who can see a button and the file with the button in it looks like a perfect match. The actual rule lives in another file that it calls.

So Codebased cuts code up at its functions, keeps the file name and line numbers on every piece, and builds a map of which files lean on which. Then the search can follow a pointer as well as match a word.`,
      formula: ["good answer", "=", "the right pages", "+", "staying inside them"],
    },
    {
      title: "How to catch one bluffing",
      body: `Ask it something its pages can’t answer. Anything decent on an easy question looks brilliant, so easy questions tell you nothing.

Then ask where it read that. An answer with a page and a line next to it can be checked in ten seconds. An answer without one is just a nice voice.

I’d keep the unanswerable questions as tests. If the bot suddenly has a lovely reply for one of those, something has gone wrong.`,
    },
    {
      title: "Your performance review",
      body: `You were a bike shop chatbot for about two minutes and you probably bluffed at least once. The notes were short, the customer was waiting, and a confident answer was *right there*.

Next time one of these things tells you something wonderful, be kind. And ask to see the note.`,
    },
  ],
  references: [
    {
      label: "Lewis et al. · The paper that named retrieval-augmented generation",
      url: "https://arxiv.org/abs/2005.11401",
    },
    { label: "Codebased · Live site", url: "https://codebased-v2.vercel.app" },
  ],
};
