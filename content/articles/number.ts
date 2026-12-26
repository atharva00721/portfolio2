import type { Note } from "@/types";

export const number: Note = {
  slug: "take-a-number",
  project: "mimick-me",
  topic: "Background jobs",
  title: "Please take a number",
  summary: "Run a café for thirty seconds. Lose some customers. Then keep nearly all of them without making the coffee any faster.",
  sections: [
    {
      title: "You’re on the till",
      body: `It’s you, one coffee machine and a queue. People leave if they stand there too long. Good luck.`,
      visual: "cafe",
    },
    {
      title: "Look at the coffee count",
      body: `The second round felt like a different café. It wasn’t. The machine is exactly as slow as before.

All that changed is what people were *waiting for*. In the first round they waited for a coffee. In the second they waited to be told “yes, got it, you’re number twelve”, which takes no time at all. After that they sat down.

People will wait surprisingly happily once they know they’ve been heard. It’s standing in line, not knowing, that makes them leave.`,
      quote: "Most people in a queue only want to know they’re in it.",
    },
    {
      title: "Websites have tills too",
      body: `Every time a page makes you watch a spinner, somebody is making the coffee at the till.

Mimick-Me is a portfolio with a chat on it. A visitor describes a project, and the freelancer gets an email with some research on who’s asking. That research is slow. The visitor doesn’t need it, didn’t ask for it, and shouldn’t have to stand there while it happens.

So the visitor gets their reply, and the rest goes to the kitchen: a \`background job\`. It even waits until the chat has been quiet for two minutes, since nobody wants a summary of half a conversation.`,
    },
    {
      title: "Now drop a slip",
      body: `Handing out numbers creates a new way to fail, and it’s a sneaky one. The customer has a number and a smile. The slip that tells the kitchen has blown under the fridge.

Nobody complains for ages. That’s what makes it worse than a queue.`,
      visual: "slips",
    },
    {
      title: "Write it in the book",
      body: `The fix is older than computers. Before you hand over the number, write the order in a book. The kitchen checks the book as well as the slips, so a lost slip only costs time. When a drink goes out, cross it off, so a second slip doesn’t become a second coffee.

Engineers call the book a \`transactional outbox\`, because of course we do. The crossing-off is the same trick as the numbered ticket in [Please press this button once](/notes/press-once).

I’ll be honest: Mimick-Me doesn’t have the book yet. Once the kitchen has the slip, it tries again if the job fails. If the slip never gets there, the app notes it in a log and carries on. For a freelancer’s inbox that’s been a fair trade. For *payments* I’d want the book on day one.`,
    },
    {
      title: "What to put on the number",
      body: `Don’t tell people it’s done. Tell them it’s *safe*. “We’ve got your message” is true the second you’ve written it down. “We’ve researched your company” might not be true for a minute, or ever.

My favourite way to test one of these: unplug the coffee machine. Can people still order? If they can, you’ve built a till. If they can’t, you’ve still got a queue.`,
      formula: ["reply when", "=", "it’s written down"],
    },
  ],
  references: [
    { label: "Mimick-Me · Source", url: "https://github.com/atharva00721/Mimick-Me" },
    {
      label: "Microservices.io · Transactional outbox",
      url: "https://microservices.io/patterns/data/transactional-outbox.html",
    },
  ],
};
