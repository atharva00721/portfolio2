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
      title: "A perfectly plausible wrong answer",
      body: `I’m looking at a dashboard. The Export button has disappeared for one of my teammates. I ask a repository assistant, “Who can export a report?” It finds a function called exportReport and explains how it turns records into a CSV file.

Every line of that explanation could be accurate. I still don’t know why my teammate can’t see the button.

I built Codebased to ask questions about GitHub repositories and inspect the source files behind the answers. The part of that workflow I care about most is the handoff from search to generation. Once the wrong evidence arrives, better wording can make a weak answer harder to spot.`,
    },
    {
      title: "Follow the decision through the code",
      body: `Here’s a tiny fictional repository. Imagine search handed the model one file at a time. Add the other files and watch which claims the available evidence supports. The example uses fixed responses so you can repeat it without a model or an API key.`,
      visual: "retrieval",
    },
    {
      title: "A button and an API answer different questions",
      body: `The component tells us when the button appears. The policy tells us which accounts meet that condition. Neither tells us what happens if someone calls the export endpoint directly. For that we’d need the server handler and the checks it runs.

That distinction matters when the original question is ambiguous. I’d be happy with an answer that says “In this view, editors see Export when the report is published.” I’d ask for another source before accepting “Only editors can download this data.”

This is the principle behind retrieval-augmented generation, or RAG, in this setting. A search step selects material from the repository. A generation step uses that material to answer. Codebased uses Gemini and surfaces the retrieved files so readers can check the connection themselves.`,
    },
    {
      title: "Spend the context budget on relationships",
      body: `If I split the repository into equal chunks, a function name might land at the end of one chunk and its return statement in the next. If I send an entire directory, I’ll also include translations, generated clients and old tests that happen to say “export” a lot.

I’d start with a small unit that preserves the decision, like a function and the imports that identify its dependencies. When the function delegates to a policy, follow that reference. When the question names an exact symbol, try an exact match alongside semantic search. A similarity score alone can’t tell me whether I’ve found both ends of a call.

I also want a revision attached to each excerpt. A component from yesterday and a policy from today could describe a combination of behaviour that never ran together. A link pinned to a commit makes a surprising answer much easier to revisit.`,
    },
    {
      title: "Test the search before rewriting the prompt",
      body: `For this example I’d put three questions in a small fixture. “What file format is produced?” needs the serializer. “Why is the button missing?” needs the component and the policy. “Can a viewer download a report through the API?” has no supported answer in these three files.

Then I’d inspect the retrieved files before reading any generated prose. Did both files needed for the second question make it into the context? If they did, does the answer mention both role and publication state? For the third question, does the assistant point out the missing server code?

Those failures call for different fixes. Missing evidence sends me back to indexing and retrieval. Ignored evidence sends me to the prompt and answer format. A confident claim about an absent file is a reason to teach the interface how to say “I need to see one more thing.”`,
    },
  ],
  references: [
    {
      label: "Lewis et al. · Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
      url: "https://arxiv.org/abs/2005.11401",
    },
    { label: "Codebased · Public repository", url: "https://github.com/atharva00721/Codebased" },
  ],
};
