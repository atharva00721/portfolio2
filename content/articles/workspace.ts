import type { Note } from "@/types";

export const workspace: Note = {
  slug: "who-told-you-that",
  topic: "Building AI",
  title: "Who told you that?",
  guide: true,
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

That’s the difference between a personal assistant and a workspace one. It isn’t a bigger model or more tools. Every message now has to answer four questions: who’s asking, where, what may be read here, and whose access may be used.

The rest of this page builds the thing that can answer them, one part at a time.`,
    },
    {
      title: "Understanding workspace agents",
      chapter: "The system",
      stage: "architecture",
      body: `A workspace agent is a model that asks for things and a program that decides whether it gets them. The model is the part everyone talks about and the smallest part you write.

There are three ways to set one up. A single shared bot is quick and leaks. An assistant each is private, and then nobody shares what the team knows. The third shares what should be shared and pays for it in checks. This guide builds the third.

Borrow the loop: calling the model, running tools, streaming, switching providers. Own what is about *your* people: identity, permissions, logins, approvals and memory. [Pydantic AI](https://pydantic.dev/docs/ai/overview/) suits a typed Python core, [eve](https://vercel.com/docs/frameworks/agents/eve) and [Mastra](https://mastra.ai/docs) suit TypeScript, the [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) suits file and shell work, the [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/) is small, and [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) suits long branching jobs. I checked their docs in December 2026, and they move fast.

The one I help build uses Pydantic AI and keeps that state in its own core. I wrote about learning this the slow way in [It said done](/notes/it-said-done).`,
    },
    {
      title: "Identity and workspace context",
      chapter: "Identity",
      stage: "identity",
      body: `A chat platform hands you an ID, not a person. Email hands you an address. Before anything else, turn both into one member of one workspace, by having each person connect their accounts once. This is *authentication*: who you are. What you may do comes later, and is a different question.

The same person can belong to two workspaces with two roles. So the run carries both, the user and the workspace, and every query after this is scoped by the pair. A guest nobody can name gets nothing private.

Settings come in two layers as well. Workspace rules set the limits, and personal preferences work inside them. The same goes for skills, the small \`SKILL.md\` folders that say how to do a job your way ([format](https://agentskills.io/specification)). A skill can explain how to use a tool and can never grant one, and a personal skill shouldn’t quietly replace a shared one with the same name.

Fix each run to one person when it starts. In a shared thread someone else will add a line while a job is still going. Queue it as its own run, or it borrows the first person’s access.`,
      code: {
        label: "Resolved once, then read-only",
        source: `@dataclass(frozen=True)
class Run:
    user: str
    workspace: str
    role: str       # this person's role in this workspace
    session: str

def start(event):
    person = linked_account(event.platform, event.sender)
    if person is None:
        return public_run(event)     # no private reads, no tools
    member = membership(person, event.workspace)
    if member is None:
        return public_run(event)
    return Run(person.id, event.workspace, member.role, new_session(event))`,
      },
    },
    {
      title: "Memory architecture",
      chapter: "Memory",
      stage: "memory",
      body: `Memory is four different promises. *Agent* memory is how to do things, and holds nothing about any customer. *User* memory is one person’s. *Workspace* memory is the team’s shared knowledge. *Session* memory is the task in front of you. They can live in one database. What makes them different is who may read each one.

Store where a memory came from next to the memory itself, then filter on that *before* the model reads anything. Asking a model to keep a secret it has already read is not a control.

Retrieval by meaning usually works on embeddings, which are lists of numbers that put similar text close together. Similarity knows nothing about permission, so the tenant and owner filters go into the same query as the search, never after it.

Plan the end of a memory when you write it: who can see it listed, how it is corrected, and what deleting it removes, including the copy in the index. In the one I work on, private notes are left out of shared rooms.`,
      code: {
        label: "Filter first, then search",
        source: `def readable(memory, person, room):
    if person is None:    # a guest nobody can name
        return False
    if memory.scope == "workspace":
        return memory.tenant == room.tenant and person.can_open(memory)
    if memory.tenant != room.tenant:
        return False
    if memory.scope == "session":
        return memory.session == room.session
    # a private channel has other people in it; only a one-to-one will do
    return room.is_dm and memory.owner == person.id

context = search(query, where=lambda m: readable(m, person, room))`,
      },
    },
    {
      title: "Connectors and integrations",
      chapter: "Connectors",
      stage: "connectors",
      body: `A connector is a login plus a list of tools. Some logins belong to the team, like the CRM. Some belong to one person, like their inbox. A service account is a third kind: it belongs to nobody in particular, which is convenient and is also why it can open far more than the person asking.

Keep every credential encrypted in one place, keyed by workspace, owner and connector. The model gets tool names, their input shapes and a label saying whose account each one is. It never gets a token. The program looks the login up at the moment of the call.

Work out the tool list again on every run, because people connect and disconnect. Split reads from writes, ask for the narrowest scope that works, and treat a rate limit or an expired token as a normal answer the model can report, not a crash. Revoking a login stops future reads and does nothing about what you already copied.

If you connect tools over MCP, its [authorization spec](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) says a server must only accept tokens issued for it, and must not pass them on.`,
    },
    {
      title: "Access control and permissions",
      chapter: "Permissions",
      stage: "permissions",
      body: `Give the assistant one powerful login and anyone who can talk to it can use it, whatever they can open themselves. Security people call this the [confused deputy](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices). OWASP files the wider habit under [excessive agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/).

So an action needs two keys. The assistant has a role of its own, the person has theirs, and both must say yes. In the sales assistant I help build, an action needs the assistant *and* the person to be allowed.

Roles (RBAC) answer most questions: admins, managers, members. Attributes (ABAC) answer the rest: whose record this is, which team owns it, how large the amount is. A permission on the tool isn’t enough when the login is shared, so check that the person can open *this* one.

Check twice, both times on the server. Once when retrieving, so the model never reads what the person can’t. Once when executing, because reading something is not permission to change it. Check at the moment of the action, since roles change mid-conversation.`,
      formula: ["may run", "=", "assistant may", "and", "person may"],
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
      title: "The agent execution lifecycle",
      chapter: "Execution",
      stage: "execution",
      body: `Here is one request going all the way through: *“Summarise the latest sales activity and prepare a report for the team.”* Play it, or step through it. Then run it again with an approval in the middle, and again with a connector that fails.

Watch who is doing each step. The model appears in only a few of them. Everything that decides access is ordinary code, and it can be tested without a model at all.`,
    },
    {
      title: "Multi-agent orchestration",
      chapter: "Many agents",
      stage: "agents",
      body: `Start with one agent. Split it when a job needs different instructions, different tools or its own context, not because a diagram with more boxes looks cleverer.

When one agent delegates, it should hand over a task and the minimum needed to do it, and get back a result it checks. The helper runs as the same person, with the same or narrower permissions. Delegation must never be a way to gain access.

Give each tool one owner, so two agents don’t both think they send the email. Decide what happens when a helper fails or never answers before it does: a timeout, a partial result that says so, and no blind retry of anything that writes.`,
    },
    {
      title: "Human-in-the-loop approvals",
      chapter: "Approvals",
      stage: "approvals",
      body: `Anything that leaves the workspace, spends money or can’t be undone should wait for a person. The program saves the exact call, stops the run, and later executes that saved call. Asking the model to “do it now” would let it write a different one.

A yes adds no permission. It answers for that one call, and permission is checked again when the call runs. If the draft changes, the old approval is void. Silence expires. A scheduled job runs as whoever owns it, and with nobody there to say yes, it should stop at anything risky.`,
      code: {
        label: "Resume the saved call, once",
        source: `def resume(approval_id, person):
    a = approvals.claim(approval_id)    # atomically: pending -> running
    if a is None:
        return                          # already handled, expired or cancelled
    if may_run(a.call, AGENT, person) == "refuse":
        return a.fail("no longer allowed")
    tools.execute(a.call, idempotency_key=a.id)`,
      },
    },
    {
      title: "Observability and reliability",
      chapter: "Traces",
      stage: "traces",
      body: `When it does something odd, “the model decided” is not an answer. Give every run one trace ID and record each step under it: what was retrieved, which tools ran and with whose login, tokens, time, errors and retries. Keep secrets and private text out of the log, or the log becomes the leak.

Networks drop and chat platforms resend. Give every write an idempotency key so a retry doesn’t send the quote twice, and say plainly when only half a job finished.

An email, a CRM field or a downloaded skill can contain instructions, and the model may follow them. This is [prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), and a firmly worded system prompt won’t settle it. Assume a run can be talked into anything it is able to do, keep that small, and keep the log that shows what happened.

Then measure the answers. Keep a set of real questions with known good sources, and check after each change that retrieval still finds them and still refuses what it should.`,
    },
    {
      title: "Production deployment and scaling",
      chapter: "Scaling",
      stage: "deployment",
      body: `The part that receives messages should answer quickly and do nothing slow. It verifies the event, drops duplicates and puts a job on a queue. Workers take jobs, a database holds runs and approvals, and the connector service is the only thing that can decrypt a login.

Then traffic arrives faster than the workers can finish it. The queue grows, everyone waits, and at some depth you have to say “try later”. That is backpressure, and it is better chosen than discovered. A queue per workspace stops one busy customer from making all the others wait.

Model calls usually dominate both time and cost, so set a budget per run and a limit per workspace. Never reuse a worker’s memory or files across tenants.

If you’re building this yourself, the order is identity, memory scopes, the permission check, connectors, then skills, with approvals before the first tool that writes anything. Every tool you add before the check is one you’ll have to go back for.

The bill for all this is an assistant that holds things back on purpose. Tell it in private that you like short answers, ask in the channel, and it may ramble, because that preference stayed home.`,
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
    { label: "Slack · Token types", url: "https://docs.slack.dev/authentication/tokens/" },
    { label: "Notion · Authorization", url: "https://developers.notion.com/guides/authorization/overview" },
    { label: "Google Drive · API scopes", url: "https://developers.google.com/workspace/drive/api/guides/api-specific-auth" },
  ],
};
