import type { Note } from "@/types";

export const started: Note = {
  slug: "you-started-this",
  topic: "Building AI",
  title: "You started this",
  summary: "Turn on your out-of-office and go on holiday. It takes one button.",
  sections: [
    {
      title: "Out of office",
      body: `Tell people you’re away. It’s the polite thing to do.`,
      visual: "ooo",
    },
    {
      title: "Nobody did anything wrong",
      body: `You wrote one message. Dana wrote one too. Each rule said “when an email arrives, reply”, and each did exactly that.

The trouble is that a reply is also an email that arrives. Any rule that reacts to a thing and produces the same kind of thing can end up feeding itself. It only needs a partner.

Every email carries headers, lines of information you don’t normally see. One of them can say whether a person or a program wrote it.`,
      visual: "loop",
    },
    {
      title: "The old fix",
      body: `Email worked this out a long time ago. A 2004 standard, [RFC 3834](https://www.rfc-editor.org/rfc/rfc3834), says automatic replies “SHOULD NOT be issued” to messages marked as automatic. A machine says it’s a machine, and other machines leave it alone.

Try that rule on two messages.`,
      visual: "skip",
    },
    {
      title: "Now everything is automated",
      body: `That rule made sense when automatic mail was receipts and out-of-offices. Now your assistant writes to my assistant about lunch. The message was typed by a machine and meant by a person.

The assistant I work on runs routines, small jobs that start when something changes. Changes it made itself don’t start them, which stops it chasing its own tail. It also means that if you *ask* it to change something, the routine watching that thing stays quiet, and that might be the one time you wanted it.

The finer rule is to ask what caused a change, not only who made it. GitHub draws a line of the same kind: most things its automation does with its own token [don’t start new runs](https://docs.github.com/en/actions/concepts/security/github_token), so a workflow can’t set itself off by accident.`,
      visual: "cause",
    },
    {
      title: "Once each",
      body: `A kinder rule is to answer each sender once and then hush for a while. The mail filtering standard for [holiday replies](https://www.rfc-editor.org/rfc/rfc5230) remembers who it has already answered, for seven days unless you say otherwise.

It breaks the loop, and Priya’s assistant gets an answer. It also means that when a real person writes again on Wednesday, they get silence. Every version of this rule shuts somebody out.`,
      visual: "cooldown",
    },
    {
      title: "Before you go",
      body: `Before you turn on anything that answers for you, ask what happens if the other side has one too.`,
    },
  ],
  references: [
    { label: "GitHub Docs · GITHUB_TOKEN", url: "https://docs.github.com/en/actions/concepts/security/github_token" },
    { label: "RFC 3834 · Automatic responses to electronic mail", url: "https://www.rfc-editor.org/rfc/rfc3834" },
    { label: "RFC 5230 · Sieve vacation extension", url: "https://www.rfc-editor.org/rfc/rfc5230" },
  ],
};
