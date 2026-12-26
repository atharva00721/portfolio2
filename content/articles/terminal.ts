import type { Note } from "@/types";

export const terminal: Note = {
  slug: "the-first-command",
  project: "devhack-terminal",
  topic: "Interaction design",
  title: "The hardest puzzle was the first command",
  summary:
    "Designing a terminal for a hackathon launch meant giving first-time visitors enough help to start playing without giving away the answer.",
  sections: [
    {
      title: "An empty prompt asks a lot",
      body: `A blinking cursor is an invitation if you spend your day in a shell. On a landing page it can look like the site stopped loading.

For Echelon Dev Society's DevHack launch, I wanted visitors to discover the event through a terminal puzzle. The puzzle was meant to slow people down. Finding out *where* to type wasn't. So once you're past its join screen, the original opens with a welcome, a list of commands and the answer syntax.`,
    },
    {
      title: "A typo deserves its own reply",
      body: `Say a player works out the word and types it without the command. A flat "Incorrect" makes them doubt an answer they already had right.

I'd answer an unknown command with the list of commands, a bare \`solve\` with an example, and only a real guess with something about the puzzle. Here is a smaller puzzle I wrote for this article.`,
      visual: "terminal",
      quote: "An error should give the player a second move.",
    },
    {
      title: "Keep the parser boring",
      body: `A puzzle terminal only needs a handful of verbs. I'd trim the line, split off the verb and lowercase it, so \`HELP\` and \`help\` match. I'd leave the argument alone until I know which puzzle it belongs to. Case might be part of a future clue.`,
      code: {
        label: "TypeScript · reading a command",
        source: `function parse(line: string) {
  const [verb, ...words] = line.trim().split(/\\s+/)
  return {
    verb: verb.toLowerCase(),
    argument: words.join(" ")
  }
}`,
      },
    },
    {
      title: "The history is part of the interface",
      body: `The clue, a failed attempt and the next hint are useful together. If each line replaces the last, the player has to memorise the clue. The original terminal keeps a history.

I'd announce new replies, keep focus in the input, and leave the view alone if someone has scrolled back to read. On a phone I'd put the common commands next to the input, which saves a trip through the symbol keyboard.`,
    },
    {
      title: "Where the game should end",
      body: `On a second visit someone may just want the event time. DevHack has commands like \`countdown\` and \`about\` alongside the puzzle, so a curious visitor can play and a returning one can get on with their day.

To test it, I'd watch someone's first ten seconds without explaining anything. Did they find the input? Did their first command work?`,
    },
  ],
  references: [
    { label: "DevHack · Try the original terminal", url: "https://devhack-cooking.vercel.app/" },
    {
      label: "MDN · Announcing additions to a log",
      url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role",
    },
  ],
};
