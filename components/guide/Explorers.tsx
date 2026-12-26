"use client";

import { useState } from "react";
import { Node, Pills, Readout, Stage, Wire, label, type Tone } from "./Stage";
import { AGENT_ACTIONS, MEMORIES, authorize, visible, type Action, type Person, type Resource, type Scope, type Workspace } from "./logic";

const PARTS = {
  request: { title: "Request", does: "A message, a schedule or a webhook.", in: "Raw event from a platform", out: "A verified, de-duplicated event", needs: [], feeds: ["identity"] },
  identity: { title: "Identity", does: "Turns platform IDs into one person.", in: "Verified event", out: "User ID", needs: ["request"], feeds: ["context"] },
  context: { title: "Workspace context", does: "Fixes the tenant, role and session for the run.", in: "User ID, channel", out: "Who, where, which workspace", needs: ["identity"], feeds: ["agent"] },
  agent: { title: "Orchestrator + model", does: "Runs the loop. The model proposes; the program decides what runs.", in: "Context, memory, tool list", out: "Proposed tool calls, the reply", needs: ["context", "memory"], feeds: ["policy", "audit"] },
  memory: { title: "Memory", does: "Returns only what this request may see.", in: "Who is asking, and where", out: "Filtered notes and documents", needs: ["context"], feeds: ["agent"] },
  policy: { title: "Policy gate", does: "Allows, refuses or pauses each call.", in: "A proposed call", out: "Allow, deny or wait", needs: ["agent", "context"], feeds: ["connectors", "audit"] },
  connectors: { title: "Connectors", does: "Looks up the right login and calls the outside service.", in: "An allowed call", out: "Results or errors", needs: ["policy"], feeds: ["agent", "audit"] },
  audit: { title: "Audit log", does: "Records who asked, what ran and who approved.", in: "Decisions and calls", out: "A history you can read later", needs: ["policy", "connectors"], feeds: [] },
} as const;
type Part = keyof typeof PARTS;
const ROWS: Part[][] = [["request"], ["identity"], ["context"], ["agent", "memory"], ["policy"], ["connectors"], ["audit"]];

export function Architecture() {
  const [picked, setPicked] = useState<Part>("agent");
  const p = PARTS[picked];
  const tone = (id: Part): Tone => (id === picked ? "model" : (p.needs as readonly string[]).includes(id) ? "ok" : (p.feeds as readonly string[]).includes(id) ? "wait" : "idle");
  return (
    <Stage title="The whole system. Select any part." legend={[["model", "Selected"], ["ok", "It depends on"], ["wait", "It feeds"]]} note="The model is one box. The rest is ordinary code you write and test.">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          {ROWS.map((row, i) => (
            <div key={row[0]}>
              {i > 0 && <Wire live={row.some((id) => id === picked || (p.feeds as readonly string[]).includes(id))} />}
              <div className={row.length > 1 ? "grid grid-cols-2 gap-2" : ""}>
                {row.map((id) => (
                  <Node key={id} tone={tone(id)} pressed={id === picked} onClick={() => setPicked(id)} title={PARTS[id].title} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="sm:sticky sm:top-8 sm:self-start" role="status">
          <p className="text-lg font-medium">{p.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{p.does}</p>
          <dl className="mt-4 space-y-3 text-[13px]">
            {([["Takes in", p.in], ["Hands on", p.out], ["Depends on", p.needs.map((n) => PARTS[n as Part].title).join(", ") || "Nothing inside"], ["Feeds", p.feeds.map((n) => PARTS[n as Part].title).join(", ") || "People reading it"]] as const).map(([k, v]) => (
              <div key={k} className="border-t border-rule pt-2">
                <dt className={label}>{k}</dt>
                <dd className="mt-1">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Stage>
  );
}

const SENDERS = {
  chat: { raw: "slack user U42", who: "Sam", role: "member", space: "acme", session: "s1", note: "Linked once, by signing in." },
  mail: { raw: "email from sam@acme.example", who: "Sam", role: "member", space: "acme", session: "s2", note: "Same person, new session." },
  other: { raw: "slack user U42, in Globex’s team", who: "Sam", role: "admin", space: "globex", session: "s3", note: "One person, two workspaces, different role in each." },
  guest: { raw: "guest U99 in a shared channel", who: null, role: "none", space: "acme", session: "s4", note: "No linked account, so nothing private." },
  late: { raw: "a colleague adds a line mid-run", who: "Mo", role: "manager", space: "acme", session: "s5", note: "Queued as Mo’s own run, never fed into Sam’s." },
} as const;

export function Identity() {
  const [from, setFrom] = useState<keyof typeof SENDERS>("chat");
  const s = SENDERS[from];
  return (
    <Stage title="Who is asking, and where?" controls={<Pills name="Arrives as" value={from} onChange={setFrom} options={[["chat", "Chat"], ["mail", "Email"], ["other", "Second workspace"], ["guest", "Guest"], ["late", "Mid-run reply"]]} />} legend={[["ok", "Resolved"], ["stop", "Unknown"]]} note="Resolve once, at the door. Everything later trusts this and nothing may rewrite it.">
      <Node title="What arrives"><span className="font-mono">{s.raw}</span></Node>
      <Wire live />
      <Node tone={s.who ? "ok" : "stop"} title="1 · Person">{s.who ? `${s.who}. ${s.note}` : s.note}</Node>
      <Wire live={!!s.who} />
      <div className="grid gap-2 sm:grid-cols-3">
        <Node tone={s.who ? "ok" : "off"} title="2 · Workspace">{s.space}, role: {s.role}</Node>
        <Node tone={s.who ? "ok" : "off"} title="3 · Settings">{s.who ? `${s.space} rules, then ${s.who}’s preferences` : "Public answers only"}</Node>
        <Node tone={s.who ? "ok" : "off"} title="4 · Session">{s.session}</Node>
      </div>
      <Readout>{`run { user: ${s.who?.toLowerCase() ?? "null"}, workspace: "${s.space}", role: "${s.role}", session: "${s.session}" }`}</Readout>
    </Stage>
  );
}

const SCOPES: Record<Scope, Record<"Stores" | "Who reads it" | "Retrieved by" | "Updated when" | "Kept apart by" | "Forgotten when", string>> = {
  agent: { Stores: "Procedures and strategies the assistant reuses", "Who reads it": "The assistant, in any workspace it serves", "Retrieved by": "Task type", "Updated when": "Someone reviews and accepts a change", "Kept apart by": "Holding nothing about any customer", "Forgotten when": "The procedure is replaced" },
  user: { Stores: "One person’s preferences and history", "Who reads it": "That person, in a one-to-one", "Retrieved by": "Owner filter, then similarity", "Updated when": "They ask it to remember", "Kept apart by": "Namespace and owner", "Forgotten when": "They delete it or leave" },
  workspace: { Stores: "Documents, decisions, CRM context", "Who reads it": "Members who may open the source", "Retrieved by": "Tenant filter, access filter, then similarity", "Updated when": "A source changes or a team fact is saved", "Kept apart by": "A tenant namespace in every query", "Forgotten when": "The source is deleted or retention ends" },
  session: { Stores: "The task, partial results, conversation state", "Who reads it": "This run", "Retrieved by": "Session ID", "Updated when": "Every step", "Kept apart by": "Session ID", "Forgotten when": "The session expires" },
};

export function MemoryExplorer() {
  const [scope, setScope] = useState<Scope>("user");
  const [room, setRoom] = useState<"dm" | "channel">("channel");
  const [space, setSpace] = useState<Workspace>("acme");
  const req = { user: "sam", workspace: space, session: space === "acme" ? "s1" : "s2", direct: room === "dm" };
  return (
    <Stage
      title="One request, four places to look"
      controls={
        <>
          <Pills name="Workspace" value={space} onChange={setSpace} options={[["acme", "Acme"], ["globex", "Globex"]]} />
          <Pills name="Sam asks in" value={room} onChange={setRoom} options={[["dm", "A direct message"], ["channel", "A shared channel"]]} />
          <Pills name="Inspect" value={scope} onChange={setScope} options={[["agent", "Agent"], ["user", "User"], ["workspace", "Workspace"], ["session", "Session"]]} />
        </>
      }
      legend={[["ok", "Reaches the model"], ["stop", "Filtered out before it"]]}
      note="Four scopes are four rules about access. They can live in one database."
    >
      <Node title="“Write this week’s sales report”">user=sam · workspace={req.workspace} · session={req.session} · {req.direct ? "one-to-one" : "shared room"}</Node>
      <Wire live />
      <ul className="space-y-1.5">
        {MEMORIES.map((m) => {
          const v = visible(m, req);
          return (
            <li key={m.namespace} className={m.scope === scope ? "" : "opacity-55"}>
              <Node tone={v.pass ? "ok" : "stop"} title={<><span className="font-mono text-[11px]">{m.namespace}</span> · {v.pass ? "included" : "left out"}</>}>
                “{m.text}” <span className="block text-ink-muted">{v.why}</span>
              </Node>
            </li>
          );
        })}
      </ul>
      <Wire live />
      <Node tone="model" title="Context the model receives">{MEMORIES.filter((m) => visible(m, req).pass).length} of {MEMORIES.length} notes</Node>
      <dl className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2" role="status">
        {Object.entries(SCOPES[scope]).map(([k, v]) => (
          <div key={k} className="border-t border-rule pt-2">
            <dt className={label}>{k}</dt>
            <dd className="mt-1 text-[13px]">{v}</dd>
          </div>
        ))}
      </dl>
    </Stage>
  );
}

// Scope names are the providers' own. Tool names are examples.
export const CONNECTORS = {
  slack: { name: "Slack", auth: "OAuth. A bot token acts as the app; a user token acts as a person.", owner: "workspace", read: ["search_messages"], write: ["post_message"], scopes: ["channels:history", "chat:write"], url: "https://docs.slack.dev/authentication/tokens/" },
  notion: { name: "Notion", auth: "OAuth. It sees only the pages someone shares with it.", owner: "workspace", read: ["search_pages", "read_page"], write: ["update_page"], scopes: ["Capabilities chosen on the integration"], url: "https://developers.notion.com/guides/authorization/overview" },
  drive: { name: "Google Drive", auth: "OAuth per person. A narrow scope covers only files they pick.", owner: "person", read: ["find_file", "read_file"], write: ["create_file"], scopes: ["drive.file", "drive.readonly (broader)"], url: "https://developers.google.com/workspace/drive/api/guides/api-specific-auth" },
  github: { name: "GitHub", auth: "A GitHub App installed on chosen repositories.", owner: "workspace", read: ["read_issue", "read_file"], write: ["comment"], scopes: ["contents: read", "issues: write"], url: "https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/about-creating-github-apps" },
  hubspot: { name: "HubSpot", auth: "OAuth, installed for the portal.", owner: "workspace", read: ["search_deals"], write: ["update_deal"], scopes: ["crm.objects.deals.read", "crm.objects.deals.write"], url: "https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/scopes" },
  salesforce: { name: "Salesforce", auth: "OAuth with a connected app. Ask for refresh access separately.", owner: "workspace", read: ["search_records"], write: ["update_record"], scopes: ["api", "refresh_token"], url: "https://help.salesforce.com/s/articleView?id=xcloud.remoteaccess_oauth_tokens_scopes.htm" },
  calendar: { name: "Google Calendar", auth: "OAuth per person.", owner: "person", read: ["list_events"], write: ["create_event"], scopes: ["calendar.events.readonly", "calendar.events"], url: "https://developers.google.com/workspace/calendar/api/auth" },
} as const;
type Connector = keyof typeof CONNECTORS;

export function ConnectorExplorer() {
  const [id, setId] = useState<Connector>("drive");
  const [who, setWho] = useState<"sam" | "mo">("sam");
  const [state, setState] = useState<"on" | "off">("on");
  const c = CONNECTORS[id];
  // In this example Mo never connected a personal account.
  const personal = c.owner === "person";
  const ready = state === "on" && !(personal && who === "mo");
  const tools = [...c.read.map((t) => [t, "read"] as const), ...c.write.map((t) => [t, "write"] as const)];
  return (
    <Stage
      title="What a connector gives the model"
      controls={
        <>
          <Pills name="Connector" value={id} onChange={setId} options={(Object.keys(CONNECTORS) as Connector[]).map((k) => [k, CONNECTORS[k].name] as const)} />
          <Pills name="Asking" value={who} onChange={setWho} options={[["sam", "Sam"], ["mo", "Mo"]]} />
          <Pills name="Connection" value={state} onChange={setState} options={[["on", "Connected"], ["off", "Revoked"]]} />
        </>
      }
      legend={[["ok", "Reads"], ["wait", "Writes, confirm first"], ["stop", "Unavailable"]]}
      note="Tool names are examples. Scope names belong to each provider; check their current docs before asking for one."
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <Node title="How it signs in">{c.auth} <a href={c.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Docs</a></Node>
        <Node title="Whose login">{personal ? "Each person connects their own." : "Installed once for the workspace."}</Node>
        <Node title="Scopes"><span className="font-mono">{c.scopes.join(" · ")}</span></Node>
        <Node tone={ready ? "idle" : "stop"} title="Right now">{ready ? `Usable by ${who === "sam" ? "Sam" : "Mo"}.` : state === "off" ? "Revoked. Future calls stop; copies already made remain." : "Mo hasn’t connected theirs. It won’t borrow Sam’s."}</Node>
      </div>
      <Wire live={ready} />
      <div className="grid gap-2 sm:grid-cols-3">
        {tools.map(([t, kind]) => (
          <Node key={t} tone={!ready ? "off" : kind === "read" ? "ok" : "wait"} title={<span className="font-mono text-[12px]">{t}</span>}>{kind}</Node>
        ))}
      </div>
      <Readout>{ready ? `model sees: ${tools.map(([t]) => `${id}.${t}`).join(", ")} (no token)` : "model sees: no tools from this connector"}</Readout>
    </Stage>
  );
}

export function PermissionSimulator() {
  const [person, setPerson] = useState<Person>("sam");
  const [space, setSpace] = useState<Workspace>("acme");
  const [action, setAction] = useState<Action>("read");
  const [resource, setResource] = useState<Resource>("team_deal");
  const { role, retrieval, decision: d } = authorize(person, space, action, resource);
  const name = person[0].toUpperCase() + person.slice(1);
  const ran = d.result === "allow";
  const flow: [string, Tone, string][] = [
    ["Retrieval authorization", retrieval ? "ok" : "stop", retrieval ? "May this record be read? Yes." : "May this record be read? No. It is never fetched."],
    ["Context assembly", retrieval ? "ok" : "off", retrieval ? "The record goes into the model's context." : "The model never learns what it says."],
    ["Tool authorization", !retrieval ? "off" : d.result === "allow" ? "ok" : d.result === "approval" ? "wait" : "stop", !retrieval ? "Not reached." : d.result === "allow" ? `May it ${action}? Yes.` : d.result === "approval" ? `May it ${action}? Only once a person confirms.` : `May it ${action}? No, even though it could read it.`],
    ["Execution", ran ? "ok" : "off", ran ? "The call runs." : "Nothing runs."],
    ["Audit log", "idle", `actor=${person} workspace=${space} ${action}:${resource} → ${d.result}`],
  ];
  return (
    <Stage
      title="Checked twice: before reading, and before doing"
      controls={
        <>
          <Pills name="Who" value={person} onChange={setPerson} options={[["ada", "Ada"], ["mo", "Mo"], ["sam", "Sam"]]} />
          <Pills name="Workspace" value={space} onChange={setSpace} options={[["acme", "Acme"], ["globex", "Globex"]]} />
          <Pills name="Wants to" value={action} onChange={setAction} options={[["read", "Read"], ["edit", "Edit"], ["send", "Send"], ["delete", "Delete"], ["connect", "Add a connector"]]} />
          <Pills name="On" value={resource} onChange={setResource} options={[["own_deal", "Their own deal"], ["team_deal", "A teammate’s"], ["other_team_deal", "Another team’s"], ["billing", "Billing"]]} />
        </>
      }
      legend={[["ok", "Passed"], ["wait", "Needs a person"], ["stop", "Failed"]]}
      note={`A made-up policy running in your browser. Admins inherit managers, who inherit members, and the assistant itself may only ${AGENT_ACTIONS.join(", ")}. Real checks run on the server; hiding a button is not one.`}
    >
      <p className="mb-3 text-[13px] text-ink-soft" role="status">{name} in {space === "acme" ? "Acme" : "Globex"}: <b className="font-semibold text-ink">{role ?? "not a member"}</b></p>
      {/* Keyed so the stages replay in order on every change. */}
      <div key={`${person}${space}${action}${resource}`}>
        {flow.map(([title, tone, text], i) => (
          <div key={title} className="walk-up" style={{ display: "block", animationDelay: `${i * 160}ms`, animationFillMode: "both" }}>
            {i > 0 && <Wire />}
            <Node tone={tone} title={title}>{text}</Node>
          </div>
        ))}
      </div>
      {d.checks.length > 0 && (
        <ol className="mt-4 space-y-1.5 border-t border-rule pt-4">
          <li className={label}>Policy evaluation</li>
          {d.checks.map((c) => (
            <li key={c.name} className="flex gap-2 text-[12px] text-ink-soft">
              <span aria-hidden="true" className={c.pass ? "text-sky-700 dark:text-sky-400" : d.result === "approval" ? "text-amber-700 dark:text-amber-300" : "text-pink-600 dark:text-pink-400"}>{c.pass ? "✓" : "✕"}</span>
              <span><b className="font-medium text-ink">{c.name}.</b> {c.why}</span>
            </li>
          ))}
        </ol>
      )}
    </Stage>
  );
}
