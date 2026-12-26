import type { Note } from "@/types";

export const retrieval: Note = {
  slug: "reading-a-repository",
  project: "codebased",
  topic: "Retrieval & AI",
  title: "Which line of code made the model say that?",
  summary:
    "How I think about retrieval in Codebased, using a missing button, three small files and a question a language model can answer very convincingly and very badly.",
  sections: [
    {
      title: "A plausible wrong answer",
      body: `The Export button has disappeared for one of my teammates. I ask a repository assistant, "Who can export a report?" It finds a function called \`exportReport\` and explains how it turns records into a CSV file.

Every line of that could be accurate. I still don't know *why* my teammate can't see the button.`,
    },
    {
      title: "Follow the decision through the code",
      body: `I built Codebased to ask questions about GitHub repositories and inspect the source files behind the answers. Here is a tiny fictional repository. Hand the model one file, then add the others, and watch which claims the evidence supports.`,
      visual: "retrieval",
      quote: "Once the wrong evidence arrives, better wording only makes a weak answer harder to spot.",
    },
    {
      title: "A button is not an API",
      body: `The component says when the button appears. The policy says who meets that condition. Neither says what happens if someone calls the export endpoint directly. For that I'd need the server handler.

So I'd accept "editors see Export when the report is published", and ask for another source before accepting "only editors can download this data".`,
    },
    {
      title: "Keep both ends of a call",
      body: `Split a repository into equal chunks and a function name can land in one chunk and its return statement in the next. Send a whole directory and you also send translations, generated clients and old tests that say "export" a lot.

I'd start from a small unit that preserves the decision, like a function and its imports, and follow the reference when it delegates. I'd also pin each excerpt to a commit, so a component from yesterday isn't read against a policy from today.`,
    },
    {
      title: "Test the search before the prompt",
      body: `I'd keep three questions as a fixture. "What file format is produced?" needs the serializer. "Why is the button missing?" needs the component and the policy. "Can a viewer download a report through the API?" has no answer in these three files.

Then I'd look at the retrieved files before reading any prose. Missing evidence sends me back to indexing. Ignored evidence sends me to the prompt. A confident claim about an absent file means the assistant needs a way to say "I need to see one more thing."`,
    },
  ],
  references: [
    {
      label: "Lewis et al. · Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
      url: "https://arxiv.org/abs/2005.11401",
    },
    { label: "Codebased · Live site", url: "https://codebased-v2.vercel.app" },
  ],
};
