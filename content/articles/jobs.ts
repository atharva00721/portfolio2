import type { Note } from "@/types";

export const jobs: Note = {
  slug: "background-jobs",
  project: "mimick-me",
  topic: "Background jobs",
  title: "What can wait after a client submits a brief?",
  summary:
    "A freelancer wants context before a call. Their visitor wants to close the tab. Those two deadlines shaped the way I built lead capture in Mimick-Me.",
  sections: [
    {
      title: "Start with the receipt",
      body: `Picture a visitor on a designer's portfolio on a Friday evening. They open the chat, leave an email, describe a redesign and say they're free on Tuesday. Meanwhile something is looking up their company, slowly.

Should the chat make them wait for that? They only need to know their brief was *saved*. Holding the reply until the research is done delays the one thing they care about.`,
      visual: "jobs",
    },
    {
      title: "What runs later",
      body: `Mimick-Me connects an embedded assistant, a portfolio and a lead dashboard. The lead email, and the optional research that goes into it, run in a delayed job scheduled with QStash, after the visitor already has their reply.

The job waits until the conversation has been quiet for two minutes. If the visitor is still typing, it schedules itself again.`,
    },
    {
      title: "Keep the original words",
      body: `A freelancer should be able to read "We need a redesign before our September launch" as soon as they open the dashboard. A summary helps scan a list, but it's a poor replacement for that sentence.

So I'd keep submitted details apart from generated context. A slow job then can't overwrite something a person corrected.`,
      quote: "The brief should be useful before the research arrives.",
    },
    {
      title: "The gap between two calls",
      body: `Saving the lead and queuing the job are two separate steps, and something can fail between them. If the database saves the lead and the process stops before publishing the job, the research never happens.

Where every follow-up matters, I'd consider a transactional outbox. This is a design option, not what the live app does.`,
      code: {
        label: "Pseudocode · recording work owed",
        source: `transaction:
  lead = saveBrief(submission)
  recordWork(lead.id, "research", lead.revision)

publisher:
  for task in pendingWork():
    queue.publish(task.id)
    markPublished(task.id)`,
      },
    },
    {
      title: "Assume a job turns up twice",
      body: `A publisher can stop after sending and before marking the task published, then send it again. A worker can save a result and fail to acknowledge it.

I'd give each task an identity from the lead, the operation and the revision, and store one result for it. That stops duplicate research cards. It doesn't stop two overlapping workers paying for the same call. For that I'd claim the task first.`,
    },
    {
      title: "Measure the delay someone feels",
      body: `I'd track time to a saved brief and time to usable research separately, plus the age of the oldest pending job. A fast median can hide the leads that never got picked up.

My acceptance test: turn the research provider off and submit a brief. Can the freelancer still arrange the call?`,
    },
  ],
  references: [
    { label: "Upstash QStash · Delivery retries", url: "https://upstash.com/docs/qstash/features/retry" },
    { label: "Mimick-Me · Public repository", url: "https://github.com/atharva00721/Mimick-Me" },
  ],
};
