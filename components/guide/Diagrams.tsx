"use client";

// One visual per chapter, each a different kind of picture: node map, relationships, layers,
// network, matrix, delegation, state machine, waterfall, queue.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Graph, { type Point } from "./Graph";
import { Pills, Readout, Stage, label, press, type Tone } from "./Stage";
import { usePlay } from "./usePlay";
import { MEMORIES, approval, authorize, queue, visible, type Action, type Approval, type ApprovalEvent, type Person, type Resource, type Scope, type Workspace } from "./logic";

function Controls({ play, total, name = "Send a request" }: { play: ReturnType<typeof usePlay>; total: number; name?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={press} onClick={play.toggle}>{play.running ? "Pause" : play.done ? "Replay" : play.at < 0 ? name : "Resume"}</button>
      <button type="button" className={press} disabled={play.done} onClick={() => play.go(play.at + 1)}>Step</button>
      <span className={`${label} ml-auto tabular-nums`}>{Math.max(0, play.at + 1)} / {total}</span>
    </div>
  );
}

function Explain({ kicker, title, children, state }: { kicker: string; title: string; children: string; state?: string }) {
  return (
    <div role="status" className="min-w-0">
      <p className={label}>{kicker}</p>
      <p className="mt-1.5 text-lg font-medium leading-snug">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-white/70">{children}</p>
      {state && <Readout>{state}</Readout>}
    </div>
  );
}
const split = "grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-center";

/* 01 · node map */
const SYSTEM: Point[] = [
  { id: "request", x: 17, y: 9, title: "Request", sub: "message or schedule" },
  { id: "identity", x: 50, y: 9, title: "Identity", sub: "who is this?" },
  { id: "context", x: 83, y: 9, title: "Workspace", sub: "tenant, role, session" },
  { id: "memory", x: 83, y: 42, title: "Memory", sub: "filtered by scope" },
  { id: "model", x: 50, y: 42, title: "Model", sub: "proposes calls" },
  { id: "policy", x: 50, y: 70, title: "Policy gate", sub: "allow, refuse, wait" },
  { id: "connectors", x: 83, y: 70, title: "Connectors", sub: "the right login" },
  { id: "audit", x: 50, y: 92, title: "Audit log", sub: "who, what, when" },
  { id: "reply", x: 17, y: 42, title: "Reply", sub: "same thread" },
];
const HOPS: { from: string; to: string; title: string; text: string; state: string }[] = [
  { from: "request", to: "identity", title: "A message becomes a person", text: "The platform ID is matched to one account.", state: "user=sam" },
  { from: "identity", to: "context", title: "The person gets a workspace", text: "Tenant, role and session are fixed for the whole run.", state: "workspace=acme role=member" },
  { from: "context", to: "memory", title: "Only what may be read", text: "Memory is filtered by tenant and owner before any ranking.", state: "3 notes in, 3 left out" },
  { from: "memory", to: "model", title: "The model reads and proposes", text: "It sees the filtered context and tool names. No tokens.", state: "proposes crm.search" },
  { from: "model", to: "policy", title: "The program decides", text: "Assistant’s role, the person’s role, then the record.", state: "crm.search → allow" },
  { from: "policy", to: "connectors", title: "The right login is used", text: "Looked up at the moment of the call.", state: "14 deals returned" },
  { from: "connectors", to: "audit", title: "It is written down", text: "Who asked, what ran, with whose login.", state: "logged actor=sam" },
  { from: "model", to: "reply", title: "The answer goes back", text: "Once, to the same thread.", state: "delivered" },
];
const EDGES = HOPS.map((h) => [h.from, h.to] as [string, string]);

export function Architecture() {
  const play = usePlay(HOPS.length);
  const hop = HOPS[play.at];
  const seen = HOPS.slice(0, play.at + 1);
  const tone = (id: string): Tone => (hop?.to === id ? (id === "model" ? "model" : "ok") : seen.some((h) => h.from === id || h.to === id) ? "ok" : "idle");
  return (
    <Stage title="One request through the whole system" controls={<Controls play={play} total={HOPS.length} />} legend={[["model", "The model"], ["ok", "Your code, visited"]]} note="The model is one box. The rest is ordinary code you write and test.">
      <div className={split}>
        <Graph points={SYSTEM} edges={EDGES} tone={tone} travel={hop && [hop.from, hop.to]} lit={seen.map((h) => [h.from, h.to])} />
        <Explain kicker={hop ? `Step ${play.at + 1}` : "Ready"} title={hop?.title ?? "“How did sales go this week?”"} state={hop?.state}>{hop?.text ?? "Press the button and watch where a message goes."}</Explain>
      </div>
    </Stage>
  );
}

/* 02 · relationships */
const PEOPLE_MAP: Point[] = [
  { id: "chat", x: 17, y: 10, title: "Chat U42", sub: "platform ID" },
  { id: "mail", x: 17, y: 34, title: "sam@acme", sub: "email" },
  { id: "chat2", x: 17, y: 62, title: "Chat U77", sub: "platform ID" },
  { id: "guest", x: 17, y: 90, title: "Guest U99", sub: "not linked" },
  { id: "sam", x: 50, y: 22, title: "Sam", sub: "one person" },
  { id: "mo", x: 50, y: 62, title: "Mo", sub: "one person" },
  { id: "acme", x: 83, y: 22, title: "Acme", sub: "its own memory" },
  { id: "globex", x: 83, y: 62, title: "Globex", sub: "its own memory" },
];
const LINKS: [string, string][] = [["chat", "sam"], ["mail", "sam"], ["chat2", "mo"], ["sam", "acme"], ["sam", "globex"], ["mo", "acme"]];
const WHO = {
  sam: { on: ["chat", "mail", "sam", "acme", "globex"], title: "Sam: two doors, two workspaces", text: "Member at Acme, admin at Globex. A run belongs to one of them, never both.", state: "run { user: sam, workspace: acme, role: member }" },
  mo: { on: ["chat2", "mo", "acme"], title: "Mo: one workspace", text: "A manager at Acme. Globex does not exist as far as Mo’s runs are concerned.", state: "run { user: mo, workspace: acme, role: manager }" },
  guest: { on: ["guest"], title: "A guest: no line to anyone", text: "Public answers only. No private reads and no tools.", state: "run { user: null }" },
};

export function Identity() {
  const [who, setWho] = useState<keyof typeof WHO>("sam");
  const w = WHO[who];
  return (
    <Stage title="Accounts, people, workspaces" controls={<Pills name="Follow" value={who} onChange={setWho} options={[["sam", "Sam"], ["mo", "Mo"], ["guest", "The guest"]]} />} legend={[["ok", "Connected"], ["stop", "Unknown"]]} note="Resolve once, at the door. Everything later trusts this and nothing may rewrite it.">
      <div className={split}>
        <Graph points={PEOPLE_MAP} edges={LINKS} height={380} tone={(id) => (w.on.includes(id) ? (id === "guest" ? "stop" : "ok") : "off")} lit={LINKS.filter(([a, b]) => w.on.includes(a) && w.on.includes(b))} />
        <Explain kicker="Who is this?" title={w.title} state={w.state}>{w.text}</Explain>
      </div>
    </Stage>
  );
}

/* 03 · layers */
const LAYERS: [Scope, string, string][] = [
  ["agent", "Agent memory", "How to do things. No customer data."],
  ["workspace", "Workspace memory", "The team’s shared knowledge."],
  ["user", "User memory", "One person’s own."],
  ["session", "Session memory", "The task in front of you."],
];

export function Memory() {
  const [space, setSpace] = useState<Workspace>("acme");
  const [room, setRoom] = useState<"channel" | "dm">("channel");
  const play = usePlay(LAYERS.length + 1, 1100);
  const still = useReducedMotion();
  const request = { user: "sam", workspace: space, session: space === "acme" ? "s1" : "s2", direct: room === "dm" };
  const got = MEMORIES.filter((m) => visible(m, request).pass && LAYERS.findIndex((l) => l[0] === m.scope) <= play.at);
  return (
    <Stage
      title="A question passes down four layers"
      controls={
        <>
          <Pills name="Workspace" value={space} onChange={(v) => { setSpace(v); play.go(-1); }} options={[["acme", "Acme"], ["globex", "Globex"]]} />
          <Pills name="Sam asks in" value={room} onChange={(v) => { setRoom(v); play.go(-1); }} options={[["channel", "A shared channel"], ["dm", "A direct message"]]} />
          <Controls play={play} total={LAYERS.length + 1} name="Retrieve" />
        </>
      }
      legend={[["ok", "Picked up"], ["stop", "Blocked at this layer"]]}
      note="Four scopes are four rules about access. They can live in one database."
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <ol className="space-y-2">
          {LAYERS.map(([scope, name, about], i) => (
            <li key={scope} className={`relative rounded-xl border p-3 transition-colors duration-500 ${play.at === i ? "border-white/60 bg-white/[0.06]" : "border-white/10"}`}>
              {play.at === i && <motion.span layoutId="query" transition={{ duration: still ? 0 : 0.4 }} className="absolute -left-1.5 top-1/2 size-3 -translate-y-1/2 rounded-full bg-[#22d3ee] shadow-[0_0_14px_#22d3ee]" />}
              <p className="text-sm font-medium">{name} <span className="font-normal text-white/45">· {about}</span></p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {MEMORIES.filter((m) => m.scope === scope).map((m) => {
                  const v = visible(m, request);
                  const seen = play.at >= i;
                  return (
                    <div key={m.namespace} className={`rounded-lg border px-2.5 py-2 transition-colors duration-500 ${!seen ? "border-white/10 text-white/45" : v.pass ? "border-[#22d3ee] bg-[#22d3ee]/10" : "border-[#fb7185] bg-[#fb7185]/10 text-white/50"}`}>
                      <p className="font-mono text-[10px] [overflow-wrap:anywhere]">{seen ? (v.pass ? "✓ " : "✕ ") : ""}{m.namespace}</p>
                      <p className="mt-1 text-[12px] leading-snug">{seen && !v.pass ? v.why : `“${m.text}”`}</p>
                    </div>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
        <div role="status" className={`rounded-xl border p-3 lg:self-end ${play.done ? "border-[#a78bfa] bg-[#a78bfa]/10" : "border-dashed border-white/20"}`}>
          <p className={label}>Context handed to the model</p>
          <ul className="mt-2 space-y-1.5">
            {got.map((m) => (
              <motion.li key={m.namespace} initial={still ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} className="text-[12px] leading-snug">“{m.text}”</motion.li>
            ))}
            {!got.length && <li className="text-[12px] text-white/45">Nothing yet.</li>}
          </ul>
        </div>
      </div>
    </Stage>
  );
}

/* 04 · network */
const NET: Point[] = [
  { id: "model", x: 50, y: 8, title: "Model", sub: "sees tool names" },
  { id: "program", x: 50, y: 34, title: "Your program", sub: "makes the call" },
  { id: "vault", x: 17, y: 34, title: "Vault", sub: "encrypted logins" },
  { id: "slack", x: 17, y: 62, title: "Slack", sub: "workspace" },
  { id: "notion", x: 50, y: 62, title: "Notion", sub: "workspace" },
  { id: "github", x: 83, y: 62, title: "GitHub", sub: "workspace" },
  { id: "hubspot", x: 17, y: 78, title: "HubSpot", sub: "workspace" },
  { id: "salesforce", x: 50, y: 92, title: "Salesforce", sub: "workspace" },
  { id: "drive", x: 83, y: 78, title: "Google Drive", sub: "each person" },
  { id: "calendar", x: 83, y: 34, title: "Calendar", sub: "each person" },
];
const PROVIDERS = {
  slack: ["Slack", "https://docs.slack.dev/authentication/tokens/"],
  notion: ["Notion", "https://developers.notion.com/guides/authorization/overview"],
  github: ["GitHub", "https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/about-creating-github-apps"],
  hubspot: ["HubSpot", "https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/scopes"],
  salesforce: ["Salesforce", "https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_tokens_scopes.htm"],
  drive: ["Google Drive", "https://developers.google.com/workspace/drive/api/guides/api-specific-auth"],
  calendar: ["Calendar", "https://developers.google.com/workspace/calendar/api/auth"],
} as const;
type Provider = keyof typeof PROVIDERS;
const NET_EDGES: [string, string][] = [["model", "program"], ["program", "vault"], ...(Object.keys(PROVIDERS) as Provider[]).map((p) => ["program", p] as [string, string])];

export function Connectors() {
  const [to, setTo] = useState<Provider>("drive");
  const personal = to === "drive" || to === "calendar";
  const hops: { e: [string, string]; title: string; text: string; state: string }[] = [
    { e: ["model", "program"], title: "The model asks by name", text: "It has a tool list and nothing secret.", state: `call ${to}.search (no token)` },
    { e: ["program", "vault"], title: "The program fetches a login", text: personal ? "This one is Sam’s own, keyed by workspace, owner and connector." : "This one belongs to the workspace.", state: `key=acme/${personal ? "sam" : "shared"}/${to}` },
    { e: ["program", to], title: "It calls the provider", text: "Token attached here and nowhere else. A rate limit comes back as an ordinary answer.", state: "200 ok" },
    { e: ["program", "model"], title: "Only the result returns", text: "The model reads what came back. It never saw how.", state: "result → model" },
  ];
  const play = usePlay(hops.length);
  const hop = hops[play.at];
  const seen = hops.slice(0, play.at + 1);
  return (
    <Stage title="The model never holds a login" controls={<Controls play={play} total={hops.length} name="Make a call" />} legend={[["model", "Model"], ["ok", "In use"]]} note="Select a service, then make a call. Whose login is a typical setup, not a rule.">
      <div className={split}>
        <Graph points={NET} edges={NET_EDGES} height={470} onPick={(id) => { if (id in PROVIDERS) { setTo(id as Provider); play.go(-1); } }} tone={(id) => (id === "model" ? "model" : id === to || seen.some((h) => h.e.includes(id)) ? "ok" : "idle")} travel={hop?.e} lit={seen.map((h) => h.e)} />
        <div>
          <Explain kicker={PROVIDERS[to][0]} title={hop?.title ?? (personal ? "Each person connects their own" : "Installed once for the workspace")} state={hop?.state}>{hop?.text ?? "Pick any service on the map."}</Explain>
          <a href={PROVIDERS[to][1]} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[13px] underline underline-offset-4">How {PROVIDERS[to][0]} signs in</a>
        </div>
      </div>
    </Stage>
  );
}

/* 05 · matrix */
const ROLES: [Person, Workspace, string][] = [["sam", "acme", "Sam · member"], ["mo", "acme", "Mo · manager"], ["ada", "acme", "Ada · admin"], ["sam", "globex", "Sam at Globex · admin"]];
const ACTIONS: [Action, string][] = [["read", "Read"], ["edit", "Edit"], ["send", "Send"], ["delete", "Delete"], ["connect", "Connect"]];
const MARK = { allow: ["✓", "bg-[#22d3ee]/20 text-[#22d3ee]"], approval: ["?", "bg-[#fbbf24]/20 text-[#fbbf24]"], deny: ["✕", "bg-[#fb7185]/15 text-[#fb7185]"] } as const;

export function Permissions() {
  const [resource, setResource] = useState<Resource>("team_deal");
  const [cell, setCell] = useState<[number, number]>([0, 0]);
  const [person, space, who] = ROLES[cell[0]];
  const [action, verb] = ACTIONS[cell[1]];
  const { retrieval, decision } = authorize(person, space, action, resource);
  const stages: [string, string, Tone][] = [
    ["Retrieval check", retrieval ? "May be read" : "Never fetched", retrieval ? "ok" : "stop"],
    ["Context", retrieval ? "Record included" : "Record absent", retrieval ? "ok" : "off"],
    ["Tool check", !retrieval ? "Not reached" : decision.result === "allow" ? "Allowed" : decision.result === "approval" ? "Ask a person" : "Refused", !retrieval ? "off" : decision.result === "allow" ? "ok" : decision.result === "approval" ? "wait" : "stop"],
    ["Execution", decision.result === "allow" ? "Runs" : decision.result === "approval" ? "Paused" : "Nothing runs", decision.result === "allow" ? "ok" : decision.result === "approval" ? "wait" : "off"],
    ["Audit", "Written down", "idle"],
  ];
  const colour: Record<Tone, string> = { ok: "border-[#22d3ee] bg-[#22d3ee]/10", wait: "border-[#fbbf24] bg-[#fbbf24]/10", stop: "border-[#fb7185] bg-[#fb7185]/10", off: "border-dashed border-white/15 text-white/40", idle: "border-white/20", model: "border-[#a78bfa]" };
  const why = decision.checks.find((c) => !c.pass)?.why ?? (retrieval ? "Both roles allow it and the record is within reach." : "This person can’t open the record, so it is never read.");
  return (
    <Stage title="Permission matrix. Pick a square." controls={<Pills name="Record" value={resource} onChange={setResource} options={[["own_deal", "Their own deal"], ["team_deal", "A teammate’s"], ["other_team_deal", "Another team’s"], ["billing", "Billing"]]} />} legend={[["ok", "Allowed"], ["wait", "Needs a person"], ["stop", "Refused"]]} note="A made-up policy. Both checks run on the server; hiding a button is not one.">
      <table className="w-full table-fixed border-separate border-spacing-1 text-center">
        <thead>
          <tr>
            <th className="w-[30%]" />
            {ACTIONS.map(([, name]) => <th key={name} className="text-[10px] font-normal text-white/50 sm:text-xs">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {ROLES.map(([p, s, name], r) => (
            <tr key={name}>
              <th className="pr-1 text-left text-[11px] font-normal leading-tight text-white/70 sm:text-sm">{name}</th>
              {ACTIONS.map(([a, verbName], c) => {
                const result = authorize(p, s, a, resource).decision.result;
                const on = r === cell[0] && c === cell[1];
                return (
                  <td key={a}>
                    <button type="button" aria-pressed={on} aria-label={`${name}, ${verbName}: ${result}`} onClick={() => setCell([r, c])} className={`h-11 w-full rounded-lg text-base transition-colors sm:h-14 ${MARK[result][1]} ${on ? "ring-2 ring-white" : ""}`}>{MARK[result][0]}</button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 text-sm" role="status"><b className="font-medium">{who}</b> wants to {verb.toLowerCase()}. <span className="text-white/65">{why}</span></p>
      <ol key={`${cell}${resource}`} className="mt-3 grid gap-2 sm:grid-cols-5">
        {stages.map(([name, result, tone], i) => (
          <motion.li key={name} initial={{ opacity: 0.15 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.3 }} className={`rounded-lg border px-2.5 py-2 ${colour[tone]}`}>
            <span className="block text-[11px] text-white/50">{name}</span>
            <span className="block text-[13px] font-medium">{result}</span>
          </motion.li>
        ))}
      </ol>
    </Stage>
  );
}

/* 07 · delegation */
const TEAM: Point[] = [
  { id: "sam", x: 50, y: 8, title: "Sam", sub: "asks for a report" },
  { id: "lead", x: 50, y: 40, title: "Coordinator", sub: "Sam’s permissions" },
  { id: "research", x: 17, y: 78, title: "Research", sub: "may read CRM" },
  { id: "write", x: 83, y: 78, title: "Writer", sub: "no tools" },
];
const HANDS: { e: [string, string]; title: string; text: string; state: string }[] = [
  { e: ["sam", "lead"], title: "The coordinator takes the job", text: "It acts as Sam, with no more than Sam has.", state: "may: crm.read, chat.post" },
  { e: ["lead", "research"], title: "Hand over a narrow task", text: "A question and a date range. Not the whole conversation.", state: "research may: crm.read" },
  { e: ["research", "lead"], title: "Check what comes back", text: "A helper’s output is input, not an instruction.", state: "14 deals, no errors" },
  { e: ["lead", "write"], title: "The writer gets only figures", text: "It has no tools, so a poisoned CRM note can do nothing here.", state: "write may: nothing" },
  { e: ["write", "lead"], title: "One owner for the send", text: "Only the coordinator may post, so it can’t be sent twice.", state: "draft ready" },
];

export function Orchestration() {
  const play = usePlay(HANDS.length);
  const hop = HANDS[play.at];
  const seen = HANDS.slice(0, play.at + 1);
  return (
    <Stage title="Delegation" controls={<Controls play={play} total={HANDS.length} name="Delegate" />} legend={[["model", "Agents"], ["ok", "Involved"]]} note="A helper may have less access than the person who asked, never more.">
      <div className={split}>
        <Graph points={TEAM} edges={[["sam", "lead"], ["lead", "research"], ["lead", "write"]]} height={330} tone={(id) => (hop?.e[1] === id ? "model" : seen.some((h) => h.e.includes(id)) ? "ok" : "idle")} travel={hop?.e} lit={seen.map((h) => h.e)} />
        <Explain kicker={hop ? `Hand-off ${play.at + 1}` : "Ready"} title={hop?.title ?? "One job, three agents"} state={hop?.state}>{hop?.text ?? "Watch what each one is given."}</Explain>
      </div>
    </Stage>
  );
}

/* 08 · state machine */
const STATES: Point[] = [
  { id: "waiting", x: 50, y: 10, title: "Waiting", sub: "call saved" },
  { id: "approved", x: 50, y: 50, title: "Approved", sub: "still not run" },
  { id: "done", x: 50, y: 90, title: "Done", sub: "ran once" },
  { id: "rejected", x: 17, y: 30, title: "Rejected" },
  { id: "expired", x: 17, y: 60, title: "Expired" },
  { id: "cancelled", x: 83, y: 30, title: "Cancelled" },
  { id: "invalid", x: 83, y: 72, title: "Void", sub: "call was edited" },
];
const MOVES: [string, string][] = [["waiting", "approved"], ["approved", "done"], ["waiting", "rejected"], ["waiting", "expired"], ["waiting", "cancelled"], ["approved", "invalid"], ["waiting", "invalid"]];

export function Approvals() {
  const [trail, setTrail] = useState<Approval[]>(["waiting"]);
  const now = trail[trail.length - 1];
  const send = (e: ApprovalEvent) => {
    const next = approval(now, e);
    if (next !== now) setTrail([...trail, next]);
  };
  const open = now === "waiting" || now === "approved";
  const events: [ApprovalEvent, string][] = [["approve", "Approve"], ["resume", "Resume the run"], ["reject", "Reject"], ["timeout", "Let it time out"], ["cancel", "Cancel"], ["change", "Edit the call"]];
  return (
    <Stage
      title="The life of one saved call"
      controls={
        <div className="flex flex-wrap gap-2">
          {events.map(([e, text]) => <button key={e} type="button" className={press} disabled={approval(now, e) === now} onClick={() => send(e)}>{text}</button>)}
          <button type="button" className={press} onClick={() => setTrail(["waiting"])}>Start over</button>
        </div>
      }
      legend={[["wait", "Waiting"], ["ok", "Permitted"], ["stop", "Will never run"]]}
      note="The run stops completely. It can wait a week without holding a worker."
    >
      <div className={split}>
        <Graph points={STATES} edges={MOVES} height={430} tone={(id) => (id !== now ? (trail.includes(id as Approval) ? "idle" : "off") : id === "waiting" ? "wait" : id === "approved" || id === "done" ? "ok" : "stop")} travel={trail.length > 1 ? [trail[trail.length - 2], now] : undefined} />
        <Explain kicker="The call, as saved" title={now === "done" ? "Sent, once" : open ? "Nothing has been sent" : "Nothing will be sent"} state={`chat.post("#sales-east", …) status=${now}`}>
          {now === "waiting" ? "The program saved the exact call and stopped." : now === "approved" ? "A yes answers for this call only. Permission is checked again when it runs." : now === "done" ? "A second resume does nothing." : "To try again the assistant has to ask again."}
        </Explain>
      </div>
    </Stage>
  );
}

/* 09 · waterfall. An invented run, in milliseconds. */
const SPANS = [
  ["identity", 0, 30, "ok", "slack:U42 → sam, workspace acme"],
  ["memory.retrieve", 30, 220, "ok", "searched 3 scopes, skipped user memory: shared room"],
  ["model: plan", 250, 800, "model", "1,840 tokens in, 96 out. Proposed crm.export."],
  ["policy: crm.export", 1050, 10, "stop", "DENIED: a member may not export. The model was told and chose search."],
  ["crm.search: failed", 1060, 420, "stop", "429 from the provider. Waited as asked."],
  ["crm.search: retry", 1580, 380, "ok", "14 deals. Safe to retry because it only reads."],
  ["model: write", 1960, 1700, "model", "4,200 tokens in, 610 out."],
  ["audit + reply", 3660, 240, "ok", "reply id msg_81:r1, delivered once"],
] as const;
const BAR = { ok: "bg-[#22d3ee]", model: "bg-[#a78bfa]", stop: "bg-[#fb7185]" };

export function Trace() {
  const [pick, setPick] = useState(3);
  return (
    <Stage title="One request, as a trace · 3.9 s · select a span" legend={[["model", "Model"], ["ok", "Code and tools"], ["stop", "Refused or failed"]]} note="An invented run. Log IDs, decisions and timings; keep tokens and private text out.">
      <ol className="space-y-1">
        {SPANS.map(([name, start, ms, tone], i) => (
          <li key={name}>
            <button type="button" aria-pressed={i === pick} onClick={() => setPick(i)} className="grid min-h-10 w-full grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-center gap-3 rounded-md px-1.5 text-left font-mono text-[11px] aria-pressed:bg-white/10 sm:grid-cols-[11rem_minmax(0,1fr)_4rem]">
              <span className="truncate">{name}</span>
              <span className="relative block h-4 rounded bg-white/5">
                <span className={`absolute inset-y-0 rounded ${BAR[tone]}`} style={{ left: `${(start / 3900) * 100}%`, width: `${Math.max(0.8, (ms / 3900) * 100)}%` }} />
              </span>
              <span className="hidden text-right tabular-nums text-white/50 sm:block">{ms} ms</span>
            </button>
          </li>
        ))}
      </ol>
      <Readout>{`${SPANS[pick][0]} · ${SPANS[pick][2]} ms · ${SPANS[pick][4]}`}</Readout>
    </Stage>
  );
}

/* 10 · queue and workers */
export function Deployment() {
  const [load, setLoad] = useState<"6" | "20" | "100">("20");
  const q = queue(Number(load), 4);
  const tone = q.turnedAway ? "#fb7185" : q.depth ? "#fbbf24" : "#22d3ee";
  const still = useReducedMotion();
  return (
    <Stage title="Queue and workers" controls={<Pills name="Jobs a minute" value={load} onChange={setLoad} options={[["6", "6"], ["20", "20"], ["100", "100"]]} />} legend={[["ok", "Keeping up"], ["wait", "Queueing"], ["stop", "Turning work away"]]} note="Simulated numbers: 4 workers, 30-second jobs, five minutes of traffic, a queue that holds 200. Not a benchmark.">
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_9rem] sm:items-end">
        <div>
          <p className={label}>Queue · each square is 5 jobs</p>
          <div aria-hidden="true" className="mt-2 grid grid-cols-10 gap-1">
            {Array.from({ length: 40 }, (_, i) => <span key={i} className="aspect-square rounded-sm border border-white/10 transition-colors duration-500" style={{ background: i < q.depth / 5 ? tone : "transparent" }} />)}
          </div>
        </div>
        <div>
          <p className={label}>Workers</p>
          <div aria-hidden="true" className="mt-2 grid grid-cols-4 gap-1 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <motion.span key={i} className="h-10 rounded-md border" style={{ borderColor: tone, background: `${tone}22` }} animate={still ? undefined : { opacity: [1, q.busy < 100 && i > 2 ? 0.25 : 0.55, 1] }} transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.3 }} />
            ))}
          </div>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4" role="status">
        {([["Capacity", `${q.capacity}/min`], ["Queued", `${q.depth}`], ["Wait", `${q.waitSeconds}s`], ["Told to retry", `${q.turnedAway}`]] as const).map(([k, v]) => (
          <div key={k} className="border-t border-white/10 pt-2">
            <dt className={label}>{k}</dt>
            <dd className="mt-1 font-mono text-2xl tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </Stage>
  );
}
