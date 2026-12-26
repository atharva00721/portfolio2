// The rules behind every simulator, kept free of React so they can be tested.
// They are a teaching model that runs in the browser; a real system enforces them on the server.

export type Role = "admin" | "manager" | "member";
export type Action = "read" | "edit" | "send" | "delete" | "connect";
export type Resource = "own_deal" | "team_deal" | "other_team_deal" | "billing";

export const PEOPLE: Record<Role, { name: string; title: string }> = {
  admin: { name: "Ada", title: "Workspace admin" },
  manager: { name: "Mo", title: "Manager, Sales East" },
  member: { name: "Sam", title: "Member, Sales East" },
};

// Each role inherits the one below it.
const GRANTS: Record<Role, Action[]> = { member: ["read", "edit", "send"], manager: ["delete"], admin: ["connect"] };
const INHERITS: Record<Role, Role[]> = { member: ["member"], manager: ["member", "manager"], admin: ["member", "manager", "admin"] };
export const roleActions = (role: Role) => INHERITS[role].flatMap((r) => GRANTS[r]);

/** What the assistant itself has been set up to do. It never deletes or installs anything. */
export const AGENT_ACTIONS: Action[] = ["read", "edit", "send", "delete"];

export type Person = "ada" | "mo" | "sam";
export type Workspace = "acme" | "globex";
// The same person can hold a different role in each workspace, or none.
export const MEMBERSHIPS: Record<Person, Partial<Record<Workspace, Role>>> = {
  ada: { acme: "admin" },
  mo: { acme: "manager" },
  sam: { acme: "member", globex: "admin" },
};

export type Check = { name: string; pass: boolean; why: string };
export type Decision = { checks: Check[]; result: "allow" | "approval" | "deny" };

function reaches(role: Role, resource: Resource) {
  if (role === "admin") return true;
  if (resource === "billing") return false;
  if (role === "manager") return resource !== "other_team_deal";
  return resource === "own_deal";
}

/** Checks run in order and stop at the first failure. */
export function evaluate(role: Role, action: Action, resource: Resource): Decision {
  const steps: (() => Check)[] = [
    () => ({ name: "Member of this workspace", pass: true, why: `${PEOPLE[role].name} signed in and belongs here.` }),
    () => ({ name: "The assistant's role allows it", pass: AGENT_ACTIONS.includes(action), why: AGENT_ACTIONS.includes(action) ? `The assistant may ${action}.` : `The assistant was never given “${action}”, whoever asks.` }),
    () => {
      const pass = roleActions(role).includes(action);
      return { name: "The person's role allows it", pass, why: pass ? `${PEOPLE[role].title} may ${action}.` : `${PEOPLE[role].title} may not ${action}.` };
    },
    () => {
      const pass = reaches(role, resource);
      return { name: "This record is within reach", pass, why: pass ? "The record's owner and team match." : "The record belongs to someone this role cannot reach." };
    },
  ];
  const checks: Check[] = [];
  for (const step of steps) {
    const check = step();
    checks.push(check);
    if (!check.pass) return { checks, result: "deny" };
  }
  const risky = action === "send" || action === "delete";
  checks.push({ name: "Approval policy", pass: !risky, why: risky ? `“${action}” changes the outside world, so a person confirms this exact call.` : "No confirmation needed." });
  return { checks, result: risky ? "approval" : "allow" };
}

/**
 * Access is decided twice: once before a record is read into the model's context, and again
 * before an action runs. Being able to read something is not permission to act on it.
 */
export function authorize(person: Person, workspace: Workspace, action: Action, resource: Resource) {
  const role = MEMBERSHIPS[person][workspace];
  if (!role) return { role, retrieval: false, decision: { checks: [{ name: "Member of this workspace", pass: false, why: "No membership here, so nothing is searched and nothing runs." }], result: "deny" } as Decision };
  const retrieval = reaches(role, resource);
  if (!retrieval) return { role, retrieval, decision: { checks: [], result: "deny" } as Decision };
  return { role, retrieval, decision: evaluate(role, action, resource) };
}

/** Illustrative arithmetic for a queue over five minutes. Not a benchmark. */
export function queue(perMinute: number, workers: number, jobSeconds = 30, limit = 200) {
  const capacity = (workers * 60) / jobSeconds;
  const backlog = Math.max(0, (perMinute - capacity) * 5);
  const depth = Math.min(limit, backlog);
  return { capacity, depth, waitSeconds: Math.round((depth / capacity) * 60), turnedAway: backlog - depth, busy: Math.min(100, Math.round((perMinute / capacity) * 100)) };
}

export type Scope = "agent" | "user" | "workspace" | "session";
export type Memory = { scope: Scope; text: string; namespace: string; owner?: string; room?: string };
export type Request = { user: string; workspace: string; session: string; direct: boolean };

export const MEMORIES: Memory[] = [
  { scope: "agent", text: "To build a sales report: pull deals first, then notes.", namespace: "agent/reporter" },
  { scope: "user", text: "Sam likes five bullets, no preamble.", namespace: "ws/acme/user/sam", owner: "sam" },
  { scope: "workspace", text: "The quarter closes on the last Friday of the month.", namespace: "ws/acme/shared" },
  { scope: "workspace", text: "Globex pricing notes.", namespace: "ws/globex/shared" },
  { scope: "user", text: "At Globex, Sam signs reports off as the admin.", namespace: "ws/globex/user/sam", owner: "sam" },
  { scope: "session", text: "Step 2 result: 14 deals changed this week.", namespace: "ws/acme/session/s1", room: "s1" },
];

/** Filtering happens before anything reaches the model. A personal note needs a one-to-one. */
export function visible(memory: Memory, req: Request): { pass: boolean; why: string } {
  if (memory.scope === "agent") return { pass: true, why: "Belongs to the assistant and holds no one's private data." };
  if (!memory.namespace.startsWith(`ws/${req.workspace}/`)) return { pass: false, why: "Another tenant. The query never searches it." };
  if (memory.scope === "workspace") return { pass: true, why: "Shared with this workspace's members." };
  if (memory.scope === "user") {
    if (memory.owner !== req.user) return { pass: false, why: "Someone else's personal note." };
    return req.direct ? { pass: true, why: "Your note, in a one-to-one." } : { pass: false, why: "Personal, and others are in the room." };
  }
  return memory.room === req.session ? { pass: true, why: "Belongs to this task." } : { pass: false, why: "A different task." };
}

export type Path = "normal" | "approval" | "failure";
export const COMPONENTS = ["Gateway", "Identity", "Memory", "Model", "Policy", "Connectors", "Audit"] as const;
export type Component = (typeof COMPONENTS)[number];
export type Step = { id: string; title: string; who: "code" | "model" | "person"; text: string; log: string; at: Component };

export function runSteps(path: Path): Step[] {
  const where: Record<string, Component> = { request: "Gateway", identity: "Identity", workspace: "Identity", context: "Memory", memory: "Memory", tools: "Model", policy: "Policy", execute: "Connectors", approval: "Policy", process: "Model", audit: "Audit", remember: "Memory", respond: "Gateway" };
  const s = (id: string, title: string, who: Step["who"], text: string, log: string): Step => ({ id, title, who, text, log, at: where[id] });
  const send = path === "approval";
  return [
    s("request", "Request arrives", "code", "Check the message really came from the chat tool, and drop repeats.", "event=msg_81 signature=ok duplicate=no"),
    s("identity", "Who is this?", "code", "Turn a platform ID into one person.", "slack:U42 → user=sam"),
    s("workspace", "Which workspace?", "code", "Fix the tenant for the whole run. Nothing later may change it.", "workspace=acme role=member session=s1"),
    s("context", "Gather context", "code", "Instructions, channel and the files this person may open.", "channel=#sales-east files=2"),
    s("memory", "Retrieve memory", "code", "Filter by scope first, then rank what is left.", "searched=agent,workspace,session skipped=user (shared room)"),
    s("tools", "Choose tools", "model", "The model sees tool names and whose account each uses. No tokens.", "offered=crm.search,drive.read,chat.post"),
    s("policy", "Check policy", "code", "Assistant's role, then the person's, then the record.", send ? "chat.post → needs approval" : "crm.search → allow drive.read → allow"),
    path === "failure"
      ? s("execute", "Run tools: one fails", "code", "The CRM says slow down. Wait as long as it asks, then retry this read. Reads are safe to repeat.", "crm.search 429 retry_after=set → retry ok")
      : s("execute", "Run tools", "code", "The program fetches the right login and makes the calls.", "crm.search ok drive.read ok"),
    send
      ? s("approval", "Wait for a person", "person", "Save the exact call and stop. Sam reads it and says yes. Only that saved call runs.", "status=waiting for=sam call=chat.post hash=9f2c")
      : s("approval", "Approval", "code", "Nothing here changes the outside world, so there's nothing to confirm.", "skipped"),
    s("process", "Put results together", "model", "The model writes the report from what the tools returned.", "sources=14 deals, 2 notes"),
    s("audit", "Write the audit log", "code", "Who asked, what ran, with whose login, and who approved.", send ? "logged actor=sam approver=sam tool=chat.post" : "logged actor=sam tools=2"),
    s("remember", "Update memory", "code", "Keep only what policy says to keep. Scratch results expire with the session.", "workspace+=none session ttl=set"),
    s("respond", "Reply", "code", "Back to the same thread, once, with an ID so a retry can't double-post.", "reply id=msg_81:r1 delivered"),
  ];
}

export type Approval = "waiting" | "approved" | "done" | "rejected" | "expired" | "cancelled" | "invalid";
export type ApprovalEvent = "approve" | "reject" | "timeout" | "cancel" | "change" | "resume";

/** A saved call can be approved once, and only while it is still the same call. */
export function approval(state: Approval, event: ApprovalEvent): Approval {
  if (state === "waiting") {
    return { approve: "approved", reject: "rejected", timeout: "expired", cancel: "cancelled", change: "invalid", resume: "waiting" }[event] as Approval;
  }
  if (state === "approved") {
    if (event === "resume") return "done";
    if (event === "change") return "invalid";
    if (event === "cancel") return "cancelled";
  }
  return state;
}
