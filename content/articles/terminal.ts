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
      body: `A blinking cursor is an invitation if you spend your day in a shell. On a hackathon landing page it can look like the website stopped loading.

For Echelon Dev Society’s DevHack launch, I wanted visitors to discover the event through a terminal puzzle. That created a funny design problem. Some friction was the point. The challenge was choosing exactly where to put it.

I wanted players to spend time working out an answer. I didn’t want them spending that time guessing whether they could type, where to type or how to submit a guess. The original terminal includes a welcome message, a list of commands and an example of the answer syntax. Here’s a smaller puzzle I wrote for this article. Try it with the buttons or type a command.`,
      visual: "terminal",
    },
    {
      title: "A typo deserves a different reply",
      body: `Imagine the answer is a word and a player types it without the command. The parser doesn’t recognise it. A generic “Incorrect” would send the player back to the puzzle even if they had just solved it.

I’d separate three kinds of feedback. An unknown verb gets a short list of available commands. A recognised verb with no argument gets an example of the expected shape. Only a well-formed guess gets a response about the puzzle itself.

Try “solve” on its own, then “solve blue”. The first response should teach you how to talk to the interface. The second should help you think about the clue. That tiny distinction keeps the game fair.`,
    },
    {
      title: "Keep the parser boring",
      body: `A puzzle terminal only needs a handful of verbs. I’d normalise whitespace, separate the verb from the rest of the line and pass the argument to a small handler. Lowercasing the verb makes HELP and help equivalent. I’d leave the argument alone until I know what kind of puzzle it belongs to. Case might be part of a future clue.`,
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
      title: "A transcript is part of the interface",
      body: `The previous clue, a failed attempt and the next hint are useful together. If each new line replaces the last, a player has to memorise the clue or repeatedly ask for it. The original terminal keeps a history. In the small example here, the puzzle stays visible while the latest response changes.

For a longer version I’d render the history as a log, announce newly appended replies and keep focus in the input. I’d also keep the newest line still if someone has scrolled back to read something. Automatically pulling them to the bottom after every animation would make the history practically useless.

On a phone I’d put the common commands next to the input. That saves a trip through the symbol keyboard and gives the player a visible inventory of actions. The challenge can stay exactly the same.`,
    },
    {
      title: "Where the game should end",
      body: `On a second visit someone may just want the event time. DevHack includes commands such as countdown and about alongside the puzzle. I like having both modes in one place. It lets a curious visitor play and a returning participant get on with planning their day.

The test I’d run with a new player is to say nothing and watch the first ten seconds. Did they find the input? Did they understand one command? If they tried something unexpected, did the response give them a second move? I’d fix a dead end there before adding another puzzle.`,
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
