// The guide's drawings. Nothing to click: each one should make its point at a glance.
// Where a picture depends on a rule, it asks logic.ts, so the drawing can't disagree with the tests.
import { type ReactNode } from "react";
import { Node, Stage, Wire } from "./Stage";
import { MEMORIES, authorize, queue, visible, type Person, type Workspace } from "./logic";

const Pair = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-2">{children}</div>;
const code = "font-mono text-[11px]";

export function Architecture() {
  return (
    <Stage title="The whole system" legend={[["model", "The model"], ["ok", "Your code"]]} note="The model is one box. The rest is ordinary code you write and test.">
      <Node tone="ok" title="Request">A message, a schedule or a webhook</Node>
      <Wire />
      <Node tone="ok" title="Identity and workspace">Who is this, and where?</Node>
      <Wire />
      <Pair>
        <Node tone="ok" title="Memory">Only what this request may see</Node>
        <Node tone="model" title="Model">Reads it and proposes tool calls</Node>
      </Pair>
      <Wire />
      <Node tone="ok" title="Policy gate">Allows, refuses or pauses each call</Node>
      <Wire />
      <Node tone="ok" title="Connectors">Fetches the right login, makes the call</Node>
      <Wire />
      <Node tone="ok" title="Audit log">Who asked, what ran, who approved</Node>
    </Stage>
  );
}

export function Identity() {
  return (
    <Stage title="Three doors, one person" legend={[["ok", "Known"], ["stop", "Unknown"]]} note="Resolve once, at the door. Everything later trusts this and nothing may rewrite it.">
      <Pair>
        <Node title="Chat"><span className={code}>user U42</span></Node>
        <Node title="Email"><span className={code}>sam@acme.example</span></Node>
      </Pair>
      <Wire />
      <Node tone="ok" title="One person: Sam">Accounts linked once, by signing in</Node>
      <Wire />
      <Pair>
        <Node tone="ok" title="At Acme">member · Acme’s rules and memory</Node>
        <Node tone="ok" title="At Globex">admin · Globex’s rules and memory</Node>
      </Pair>
      <div className="mt-4">
        <Node tone="stop" title="A guest with no linked account">Public answers only. No private reads, no tools.</Node>
      </div>
    </Stage>
  );
}

export function Memory() {
  const request = { user: "sam", workspace: "acme", session: "s1", direct: false };
  return (
    <Stage title="Sam asks for a report, in a shared channel" legend={[["ok", "Reaches the model"], ["stop", "Filtered out before it"]]} note="Four scopes are four rules about access. They can live in one database.">
      <ul className="space-y-1.5">
        {MEMORIES.map((m) => {
          const v = visible(m, request);
          return (
            <li key={m.namespace}>
              <Node tone={v.pass ? "ok" : "stop"} title={<span className={code}>{m.namespace}</span>}>
                “{m.text}” {v.why}
              </Node>
            </li>
          );
        })}
      </ul>
    </Stage>
  );
}

const CONNECTORS = [
  ["Slack", "Workspace", "https://docs.slack.dev/authentication/tokens/"],
  ["Notion", "Workspace", "https://developers.notion.com/guides/authorization/overview"],
  ["GitHub", "Workspace", "https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/about-creating-github-apps"],
  ["HubSpot", "Workspace", "https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/scopes"],
  ["Salesforce", "Workspace", "https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_tokens_scopes.htm"],
  ["Google Drive", "Each person", "https://developers.google.com/workspace/drive/api/guides/api-specific-auth"],
  ["Google Calendar", "Each person", "https://developers.google.com/workspace/calendar/api/auth"],
] as const;

export function Connectors() {
  return (
    <Stage title="The model never holds a login" legend={[["model", "The model"], ["ok", "Your code"]]} note="“Whose login” is a typical setup, not a rule. Each name links to that provider’s docs.">
      <Node tone="model" title="Model asks"><span className={code}>drive.find_file(“Acme renewal”)</span></Node>
      <Wire />
      <Node tone="ok" title="Program looks up the login">By workspace, owner and connector. Encrypted.</Node>
      <Wire />
      <Node tone="ok" title="Provider answers">The result goes back to the model. The token doesn’t.</Node>
      <table className="mt-4 w-full text-[12px]">
        <thead>
          <tr className="border-b text-left text-ink-muted">
            <th className="py-1.5 font-normal">Connector</th>
            <th className="py-1.5 font-normal">Whose login</th>
          </tr>
        </thead>
        <tbody>
          {CONNECTORS.map(([name, owner, url]) => (
            <tr key={name} className="border-b last:border-0">
              <td className="py-1.5">
                <a href={url} target="_blank" rel="noopener noreferrer" className="underline decoration-rule underline-offset-4 hover:decoration-ink">{name}</a>
              </td>
              <td className="py-1.5 text-ink-soft">{owner}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Stage>
  );
}

const CASES: [Person, Workspace, "read" | "send" | "connect", string][] = [
  ["sam", "acme", "read", "Sam at Acme reads a teammate’s deal"],
  ["sam", "globex", "read", "Sam at Globex, same request"],
  ["mo", "acme", "connect", "Mo, a manager, adds a connector to it"],
  ["ada", "acme", "send", "Ada, an admin, sends it out"],
];
const VERDICT = { allow: ["ok", "Allowed"], approval: ["wait", "Needs a yes"], deny: ["stop", "Refused"] } as const;

export function Permissions() {
  return (
    <Stage title="Checked twice" legend={[["ok", "Allowed"], ["wait", "Needs a person"], ["stop", "Refused"]]} note="A made-up policy. Both checks run on the server; hiding a button is not one.">
      <Node tone="ok" title="1 · May this be read?">If not, it is never fetched</Node>
      <Wire />
      <Node tone="model" title="Model">Sees only what passed, then proposes an action</Node>
      <Wire />
      <Node tone="ok" title="2 · May this be done?">Assistant may and person may. Risky actions wait.</Node>
      <Wire />
      <Node title="Audit log" />
      <ul className="mt-4 space-y-1.5">
        {CASES.map(([who, space, action, text]) => {
          const [tone, word] = VERDICT[authorize(who, space, action, "team_deal").decision.result];
          return (
            <li key={text}>
              <Node tone={tone} title={word}>{text}</Node>
            </li>
          );
        })}
      </ul>
    </Stage>
  );
}

export function Orchestration() {
  return (
    <Stage title="Handing work to a helper" legend={[["model", "Coordinator"], ["ok", "Narrowed"]]} note="A helper may have less access than the person who asked, never more.">
      <Node tone="model" title="Coordinator">Acts as Sam: may read the CRM and post to #team</Node>
      <Wire />
      <Pair>
        <Node tone="ok" title="Research helper">Reads the CRM. Cannot post.</Node>
        <Node tone="ok" title="Writing helper">No tools. Sees only the figures.</Node>
      </Pair>
      <Wire />
      <Node tone="model" title="Coordinator checks the result">A helper’s output is input, not an instruction</Node>
    </Stage>
  );
}

export function Approvals() {
  return (
    <Stage title="One saved call, from question to answer" legend={[["ok", "Runs"], ["wait", "Waiting"], ["stop", "Never runs"]]} note="The run stops completely. It can wait a week without holding a worker.">
      <Node title="The call, as saved"><span className={code}>chat.post(“#sales-east”, “Weekly report…”)</span></Node>
      <Wire />
      <Node tone="wait" title="Waiting for a person">Nothing has been sent</Node>
      <Wire />
      <Pair>
        <Node tone="ok" title="Approved">Permission checked again, then run once</Node>
        <Node tone="stop" title="Otherwise">Rejected, expired, cancelled, or the call was edited</Node>
      </Pair>
    </Stage>
  );
}

// An invented run. Milliseconds.
const SPANS = [
  ["identity", 0, 30, "ok"],
  ["memory.retrieve", 30, 220, "ok"],
  ["model: plan", 250, 800, "model"],
  ["crm.search: failed", 1060, 420, "stop"],
  ["crm.search: retry", 1580, 380, "ok"],
  ["model: write", 1960, 1700, "model"],
  ["audit + reply", 3660, 240, "ok"],
] as const;
const BAR = { ok: "bg-sky-400", model: "bg-ink", stop: "bg-pink-500" };

export function Trace() {
  return (
    <Stage title="One request, as a trace · 3.9 s" legend={[["model", "Model"], ["ok", "Code and tools"], ["stop", "Failed"]]} note="An invented run. Log IDs, decisions and timings; keep tokens and private text out.">
      <ol className="space-y-2">
        {SPANS.map(([name, start, ms, tone]) => (
          <li key={name} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_3.5rem] items-center gap-2 font-mono text-[11px]">
            <span className="truncate">{name}</span>
            <span className="relative block h-3 rounded bg-paper">
              <span className={`absolute inset-y-0 rounded ${BAR[tone]}`} style={{ left: `${(start / 3900) * 100}%`, width: `${Math.max(1, (ms / 3900) * 100)}%` }} />
            </span>
            <span className="text-right tabular-nums text-ink-muted">{ms} ms</span>
          </li>
        ))}
      </ol>
    </Stage>
  );
}

export function Deployment() {
  return (
    <Stage title="Where it runs, and what backs up" legend={[["ok", "Keeping up"], ["wait", "Queueing"], ["stop", "Turning work away"]]} note="Simulated numbers: 4 workers, 30-second jobs, five minutes of traffic, a queue that holds 200. Not a benchmark.">
      <Node title="Gateway">Verifies, de-duplicates and enqueues</Node>
      <Wire />
      <Node title="Queue, one per workspace">So one busy customer doesn’t hold up the rest</Node>
      <Wire />
      <Node title="Workers">Capacity: {queue(6, 4).capacity} jobs a minute</Node>
      <Wire />
      <div className="grid gap-2 sm:grid-cols-3">
        <Node title="Database">Runs, approvals, audit</Node>
        <Node title="Memory index">With tenant and owner</Node>
        <Node title="Connector service">Encrypted logins</Node>
      </div>
      <ul className="mt-4 space-y-1.5">
        {[6, 20, 100].map((rate) => {
          const q = queue(rate, 4);
          return (
            <li key={rate}>
              <Node tone={q.turnedAway ? "stop" : q.depth ? "wait" : "ok"} title={`${rate} jobs a minute`}>
                {q.depth} queued · {q.waitSeconds}s wait{q.turnedAway ? ` · ${q.turnedAway} told to try later` : ""}
              </Node>
            </li>
          );
        })}
      </ul>
    </Stage>
  );
}
