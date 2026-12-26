import type { Note } from "@/types";

export const box: Note = {
  slug: "the-box-said-no",
  project: "devhack-terminal",
  topic: "Error messages",
  title: "You got it right. The box said no.",
  summary: "A four-line puzzle that a child could solve, and a text box that would rather you didn’t.",
  sections: [
    {
      title: "A very easy puzzle",
      body: `There’s a word hidden in these four lines. Find it and type it in. I’m timing you, but only because it’ll be funny later.`,
      visual: "stubborn",
    },
    {
      title: "Two kinds of hard",
      body: `The puzzle was fine. The box was the problem. You had the answer, and it wouldn’t say so. It wouldn’t even say it *understood* you.

Some difficulty is the reason you came. Nobody wants a crossword that fills itself in. The other kind is a sticky door on the way to the crossword. From the outside they look the same, because either way someone is stuck and annoyed.

The difference is what they’re stuck on.`,
      quote: "“Invalid” is what a box says when it can’t be bothered.",
    },
    {
      title: "I’ve built this box",
      body: `For a hackathon launch I made a terminal you could play. Solve the puzzle and it congratulated you and handed over a secret code. I wanted the puzzle to be the hard part.

It did print the rules at the top: type \`solve\`, then your answer. But if you worked out the word and typed only the word, it said \`Command not found\`. You’d cracked it, and my terminal was correcting your grammar.

People don’t read rules when they’re excited. They type the answer. That’s the best moment in the whole thing, and I’d put an error message on it.`,
    },
    {
      title: "You’ve met its cousins",
      body: `The card field that hates spaces, though the card is printed with them. The phone field that wants no country code, or insists on one, and won’t say which until you’re wrong.

Type an Indian mobile number however you’d write it on paper. Both boxes get the same thing.`,
      visual: "phone",
      code: {
        label: "TypeScript · the whole fix",
        source: `function phone(typed: string) {
  const digits = typed.replace(/\\D/g, "")
  const number = digits.replace(/^(0|91)(?=\\d{10}$)/, "")
  return /^[6-9]\\d{9}$/.test(number) ? number : null
}`,
      },
    },
    {
      title: "When to say no anyway",
      body: `Being forgiving isn’t the same as guessing. If someone types \`03/04\`, that’s March in one country and April in another, and picking one quietly is worse than any error. So ask: “3 April or 4 March?”

The rule I’d use now: if there’s only *one thing* they could have meant, take it. If there are two, show both. Save “no” for when there really isn’t an answer in there, and then say what one looks like.`,
      formula: ["one meaning", "→", "accept", "two", "→", "ask"],
    },
    {
      title: "The box, after a talking-to",
      body: `New word, same sort of puzzle. This time answer however you like. Shout it. Put it in a sentence.`,
      visual: "kinder",
    },
  ],
  references: [
    { label: "DevHack · The original terminal", url: "https://devhack-cooking.vercel.app/" },
    {
      label: "GOV.UK Design System · Allow different formats",
      url: "https://design-system.service.gov.uk/patterns/phone-numbers/",
    },
  ],
};
