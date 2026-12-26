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
      body: `Picture a designer’s portfolio on a Friday evening. A visitor leaves an email address, describes a redesign and says they’re free on Tuesday. A background service is looking up information about the visitor’s company. It’s taking its time.

Should the form keep spinning?

The cleanest way I’ve found to answer that is to write the confirmation message first. “Your brief has been received” is a promise about saved information. “Your call is booked” is a promise about a calendar. “Your company profile is ready” is a third promise that the visitor never asked for.

Mimick-Me connects an embedded assistant, a portfolio and a lead dashboard. I moved follow-up research into background jobs using QStash. The diagram shows which work the visitor needs to wait for. Try making the research provider slower.`,
      visual: "jobs",
    },
    {
      title: "Keep the original words",
      body: `I’d make the brief useful on its own. A freelancer should be able to read “We need a redesign before our September launch” as soon as they open the dashboard. A generated summary can help scan a list of leads, but it’s a poor replacement for the one sentence where a client explained what matters.

That changes how I’d store the result. Keep submitted details separate from generated context. Give the research its own state and a time of last update. A missing result can then mean “pending” or “unavailable” without making the whole lead look broken.

There’s a nice side effect. If someone corrects a company name manually, a slow job shouldn’t silently overwrite that change. Separate fields make the owner of each piece of information obvious.`,
    },
    {
      title: "The gap between two successful calls",
      body: `Moving the slow part to a queue creates a smaller, more interesting problem. What if the database saves the lead and the process stops just before publishing the job? The visitor got what they needed, but the dashboard might show “research pending” forever.

For a workflow where every follow-up matters, I’d consider a transactional outbox. In the same database transaction, write the brief and a small record describing the work owed. A publisher reads those records and sends the jobs. The outline below is a design option, separate from the live implementation.`,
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
      title: "Assume a job can turn up twice",
      body: `Look at the last two lines. A publisher could stop after sending a job and before marking it published. On the next pass it may send the same job again. Delivery retries also matter when a worker saves the result but fails to acknowledge the request.

I’d give each task a stable identity tied to the lead, the operation and the revision. Store one result for that identity. A second delivery of a completed task can then acknowledge it without attaching another research card. If the lead has changed, the worker should check that revision before applying its result.

That protects the dashboard from duplicates. It doesn’t automatically prevent two overlapping workers from paying for the same external call. If that cost matters, I’d also claim the task before starting work and plan for a worker that disappears while holding the claim.`,
    },
    {
      title: "Measure the delay someone actually feels",
      body: `I’d track time to a saved brief and time to usable research separately. A third useful number is the age of the oldest pending job. A fast median can hide the handful of leads that never got picked up.

My favourite acceptance test here is simple. Turn the research provider off, submit a brief and open the dashboard. Can the freelancer still reply with enough detail to arrange the call? That’s the part of the product I want to keep working on a bad Friday evening.`,
    },
  ],
  references: [
    { label: "Upstash QStash · Delivery retries", url: "https://upstash.com/docs/qstash/features/retry" },
    { label: "Mimick-Me · Public repository", url: "https://github.com/atharva00721/Mimick-Me" },
  ],
};
