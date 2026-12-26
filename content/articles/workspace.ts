import type { Note } from "@/types";

export const workspace: Note = {
  slug: "who-told-you-that",
  topic: "Building AI",
  title: "Who told you that?",
  summary: "A working guide to building one assistant for a whole team. It starts with you telling it something in private.",
  sections: [
    {
      title: "Between us",
      body: `Your team has one assistant. You can also message it on your own.`,
      visual: "confide",
    },
    {
      title: "Later, in the team channel",
      body: `Sam has a perfectly reasonable question.`,
      visual: "channel",
    },
    {
      title: "Nobody hacked anything",
      body: `The assistant remembered what it was told and used it when it seemed relevant. For one person, that’s the point of memory. Give the same memory to twelve people and it’s a gossip.

That’s the difference between a personal assistant and a workspace one. It isn’t a bigger model or more tools. Every message now has to answer four questions: who’s asking, where, what may be read here, and whose access may be used.`,
    },
    {
      title: "Three ways to set it up",
      body: `A single shared bot is quick and leaks. An assistant each is private, and then nobody shares what the team knows. The third shares what should be shared and pays for it in checks.`,
      visual: "setups",
    },
    {
      title: "What you’re building",
      body: `The model is the part everyone talks about and the smallest part you write. Around it sits a program that receives messages, works out who sent them, gathers what the model may read, and runs what it asks for. Step through one message.`,
      visual: "path",
    },
    {
      title: "Identity: know who’s talking",
      body: `A chat platform hands you an ID, not a person. Email hands you an address. Before anything else, turn both into one member of your workspace, by having each person connect their accounts once.

Do this first because everything later hangs off it. If you can’t say who sent a message, the safe answer is that they get nothing private. Guests in shared channels are the case people forget.`,
      visual: "identity",
    },
    {
      title: "Two people, one thread",
      body: `Fix each run to one person when it starts. In a shared thread, someone else will add a line while a job is still going. Queue it as its own run, or it borrows the first person’s access.`,
      visual: "runs",
    },
    {
      title: "Skills: instructions, not powers",
      body: `A skill is a folder with a \`SKILL.md\` file that says how to do one job your way. The [Agent Skills format](https://agentskills.io/specification) loads it in stages: the model sees each skill’s name and description, and reads the rest only when it needs it. That is how you can have fifty without filling the context with all of them.

The rule that matters in a team: a skill can explain how to use a tool, and can never grant one. Somebody will write “you are allowed to delete deals” in a skill file. The permission check must not care.

Decide who can add them. A shared skill changes what the assistant does for everybody, so treat adding one like merging code. Keep a built-in from being quietly replaced by a new skill with the same name.`,
      visual: "skills",
    },
    {
      title: "Connectors: a login per person",
      body: `Some accounts belong to the team, like the CRM. Some belong to one person, like their inbox. Store both kinds encrypted in one place, keyed by owner and connector. The model gets tool names and a label saying whose account each one is. It never gets a token. The program looks up the login at the moment of the call.

Work out the tool list again on every run, because people connect and disconnect. And be honest about disconnecting: revoking a login stops future reads, and does nothing about what you already copied.

If you connect tools over MCP, its [authorization spec](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) says a server must only accept tokens issued for it, and must not pass them on.`,
      visual: "connectors",
    },
    {
      title: "Permissions: two keys",
      body: `Give the assistant one powerful login and anyone who can talk to it can use it, whatever they can open themselves. Security people call this the [confused deputy](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices). OWASP files the wider habit under [excessive agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/).

Checking only the person has its own problem: the assistant can then do anything they can, including things you never meant to automate. So give the assistant a role of its own and require both.

Check when the action happens, not when the conversation starts. Roles change. A yes from an approval card adds no permission; it only answers for that one call. A scheduled job runs as whoever owns it, and with nobody there to say yes, it should stop at anything risky.

A permission on the tool isn’t enough when the login is shared. The team’s CRM account can open every record, so check that the person can open *this* one.

In the sales assistant I help build, an action needs the assistant *and* the person to be allowed.`,
      visual: "keys",
      code: {
        label: "The check, before every tool call",
        source: `def may_run(call, agent, person):
    needed = call.tool.permission
    if needed not in agent.role or needed not in person.role:
        return "refuse"
    if call.record and not person.can_open(call.record):
        return "refuse"   # the shared login could; this person can't
    if call.tool.risky:
        return "ask"      # save this exact call, wait for a yes
    return "run"`,
      },
    },
    {
      title: "Memory: it has an address",
      body: `Store where each memory came from next to the memory itself: this person, this channel, or the whole workspace. Filter on that *before* the model reads anything. Asking the model to keep a secret it has already read is not a control.

Decide what gets written, too. Saving only when someone asks is dull and predictable, which is what you want at first. And give people a way to see and delete what’s held about them.

In the one I work on, private notes are left out of shared rooms. Flip the two switches and watch your note.`,
      visual: "memory",
      code: {
        label: "Filter first, then build the prompt",
        source: `def readable(memory, person, room):
    if person is None:    # a guest nobody can name
        return False
    if memory.scope == "workspace":
        return True
    if memory.scope == "channel":
        return memory.channel == room.id
    # a private channel has other people in it; only a one-to-one will do
    return room.is_dm and memory.owner == person.id

context = [m for m in memories if readable(m, person, room)]`,
      },
    },
    {
      title: "What it reads can talk back",
      body: `An email, a CRM field, a guest’s message or a skill someone downloaded can all contain instructions, and the model may follow them. This is [prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), and wording the system prompt firmly won’t settle it.

So assume a run can be talked into anything it is able to do, and keep that small: the checks above, an approval before anything leaves the workspace, and a log of who asked, who said yes and whose login ran. The log is how you find out what happened.`,
    },
    {
      title: "Workspace or personal",
      body: `Every part above exists twice, once for the team and once for you. Most of the confusing behaviour comes from nobody having decided which one wins. Pick a part.`,
      visual: "levels",
    },
    {
      title: "Which framework",
      body: `Borrow the loop: calling the model, running tools, streaming, switching providers. Own what is about *your* people: identity, permissions, logins, approvals and memory scopes. A framework’s own copy of those tends to drift from yours.

The one I help build uses Pydantic AI and keeps that state in its own core. I wrote about learning this the slow way in [It said done](/notes/it-said-done).`,
      visual: "picker",
    },
    {
      title: "Build in this order",
      body: `Identity. Then memory scopes. Then the permission check. Then connectors, then skills, and approvals before the first tool that writes anything. Every tool you add before the check is one you’ll have to go back for.

Two last traps. Don’t keep settings or history in two places, or they will disagree. And give every write an ID, because chat platforms resend and networks drop, and a retry shouldn’t send the quote twice.

The bill for all this is an assistant that holds things back on purpose. Tell it in private that you like short answers, ask in the channel, and it may ramble, because that preference stayed home.`,
      formula: ["may run", "=", "assistant may", "and", "person may"],
    },
    {
      title: "Before you go",
      body: `Next time there’s an assistant in your team chat, think about what you told it on your own.`,
    },
  ],
  references: [
    { label: "Agent Skills · Specification", url: "https://agentskills.io/specification" },
    { label: "Model Context Protocol · Authorization", url: "https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization" },
    { label: "Model Context Protocol · Security best practices", url: "https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices" },
    { label: "OWASP · LLM01 Prompt Injection", url: "https://genai.owasp.org/llmrisk/llm01-prompt-injection/" },
    { label: "OWASP · LLM06 Excessive Agency", url: "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/" },
  ],
};
