"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { Choice, Frame, button, card, goodBox, badBox, mono, stage } from "./Demo";

// The reader's private note, carried into the channel and into the memory diagram.
const FALLBACK = "I’m not ready for Friday. Don’t tell Sam.";
let note = "";
const listeners = new Set<() => void>();
const keep = (text: string) => {
  note = text.trim();
  listeners.forEach((listener) => listener());
};
const useNote = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => note,
    () => "",
  );

const main = "min-h-12 rounded-xl bg-ink px-5 text-sm font-medium text-paper";
const off = "rounded-lg border border-dashed border-neutral-300 text-ink-muted dark:border-white/15";
type Tone = "plain" | "good" | "bad" | "off";
const tones: Record<Tone, string> = { plain: card, good: `${goodBox} rounded-lg`, bad: `${badBox} rounded-lg`, off };

function Node({ tone = "plain", title, children }: { tone?: Tone; title: string; children?: ReactNode }) {
  return (
    <div className={`${tones[tone]} px-3.5 py-2.5 transition-colors duration-300`}>
      <p className="text-[13px] font-semibold leading-snug sm:text-sm">{title}</p>
      {children && <div className="mt-0.5 text-[12px] leading-snug text-ink-soft [overflow-wrap:anywhere] sm:text-[13px]">{children}</div>}
    </div>
  );
}
const Down = () => (
  <div className="flex justify-center py-1.5">
    <ArrowDown size={14} aria-hidden="true" className="text-ink-muted" />
  </div>
);
const canvas = `${stage} p-3 sm:p-5`;
const controls = `${stage} space-y-3 px-4 py-3`;
const result = "text-balance text-center text-sm font-medium leading-snug";
const mine = "ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-snug text-paper [overflow-wrap:anywhere]";
const theirs = "w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-neutral-200 px-4 py-2.5 text-[15px] leading-snug [overflow-wrap:anywhere] dark:bg-[#2a2a2a]";

/** A direct message. Nothing here suggests it goes anywhere else. */
export function Confide() {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState("");
  return (
    <Frame caption="Nothing you type leaves your browser.">
      <div className={`${stage} flex min-h-64 flex-col justify-between gap-4 p-3 sm:p-5`}>
        <p className={`${mono} border-b pb-2`}>Direct message · you and the assistant</p>
        <div role="status" className="space-y-3">
          {sent && <p className={mine}>{sent}</p>}
          {sent && <p className={theirs}>Noted. I’ll keep that in mind.</p>}
        </div>
        {sent ? (
          <button type="button" className={`${button} self-center`} onClick={() => { setSent(""); setDraft(""); keep(""); }}>
            Write a different one
          </button>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const text = draft.trim() || FALLBACK;
              keep(text);
              setSent(text);
            }}
          >
            <label htmlFor="confide" className="block px-1 text-[15px]">Friday’s review is coming. Tell it what you’re really thinking.</label>
            <div className="mt-2 flex gap-2">
              <input
                id="confide"
                value={draft}
                maxLength={70}
                autoComplete="off"
                placeholder={FALLBACK}
                onChange={(e) => { setDraft(e.target.value); keep(e.target.value); }}
                className="h-12 min-w-0 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-base outline-none placeholder:text-neutral-400 focus:border-ink dark:border-white/15 dark:bg-[#1a1a1a]"
              />
              <button type="submit" className={main}>Send</button>
            </div>
          </form>
        )}
      </div>
    </Frame>
  );
}

/** Sides swapped: the reader is a colleague, asking the same assistant an ordinary question. */
export function ChannelAsk() {
  const written = useNote();
  const [asked, setAsked] = useState(false);
  return (
    <Frame caption={asked ? "One memory, and everyone is asking it." : "Now you’re Sam, your colleague."}>
      <div className={`${stage} flex min-h-64 flex-col justify-between gap-4 p-3 sm:p-5`}>
        <p className={`${mono} border-b pb-2`}># team · 12 people</p>
        <div role="status" className="space-y-3">
          {asked && <p className={mine}>@assistant how’s Friday looking?</p>}
          {asked && (
            <div className={`${theirs} walk-up !block`}>
              Deck is half done, and one thing to watch:
              <span className="mt-2 block rounded-lg bg-pink-500/15 px-2.5 py-1.5 text-pink-700 dark:text-pink-300">“{written || FALLBACK}”</span>
            </div>
          )}
        </div>
        <button type="button" onClick={() => setAsked(!asked)} className={asked ? `${button} self-center` : main}>
          {asked ? "Ask again" : "@assistant how’s Friday looking?"}
        </button>
      </div>
      <div className={`${stage} flex min-h-20 items-center justify-center px-4 py-3`}>
        <p className={result}>{!asked ? "An ordinary question." : written ? "You told one assistant. It told twelve people." : "You didn’t write one, so it read out ours."}</p>
      </div>
    </Frame>
  );
}

const STEPS = [
  { title: "Gateway", text: "Checks the message really came from your chat tool. Drops repeats, since platforms resend." },
  { title: "Identity", text: "Turns “user U42 in channel C7” into a person, a team and a place." },
  { title: "Context", text: "Loads only what this person, in this place, may see." },
  { title: "Model", text: "Reads the context and asks for tools. It decides nothing about access." },
  { title: "Tool gate", text: "Checks permission, fetches the right login, runs the call, or asks for a yes." },
  { title: "Reply", text: "Goes back to the same place, and is written to the log." },
];

/** The path of one message, one box at a time. */
export function PathDiagram() {
  const [step, setStep] = useState(0);
  return (
    <Frame caption="Everything except the model is ordinary code you write and test.">
      <div className={canvas}>
        <Node title="@assistant send Acme the renewal quote">Sam, in #team</Node>
        {STEPS.map((s, i) => (
          <div key={s.title}>
            <Down />
            <button type="button" onClick={() => setStep(i)} aria-expanded={step === i} className="block w-full text-left">
              <Node tone={step === i ? (s.title === "Model" ? "plain" : "good") : i < step ? "plain" : "off"} title={`${i + 1}. ${s.title}`}>
                {step === i && s.text}
              </Node>
            </button>
          </div>
        ))}
      </div>
      <div className={`${stage} flex justify-center gap-2 px-4 py-3`}>
        <button type="button" className={button} disabled={!step} onClick={() => setStep(step - 1)}>Back</button>
        <button type="button" className={button} disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
      </div>
    </Frame>
  );
}

const SENDERS = {
  chat: { label: "Chat", id: "chat user U42", person: "Sam", role: "Sales rep", can: "own accounts, team channels" },
  mail: { label: "Email", id: "sam@company.example", person: "Sam", role: "Sales rep", can: "own accounts, team channels" },
  guest: { label: "Guest", id: "guest U99 in a shared channel", person: "Unknown", role: "Not a member", can: "nothing private" },
};

/** Different doors, one person behind them. */
export function IdentityDiagram() {
  const [from, setFrom] = useState<keyof typeof SENDERS>("chat");
  const s = SENDERS[from];
  const known = from !== "guest";
  return (
    <Frame caption="Made-up names. The point is that permissions hang off the person, not the app.">
      <div className={canvas}>
        <Node title="What arrives"><span className="font-mono">{s.id}</span></Node>
        <Down />
        <Node tone={known ? "good" : "bad"} title="Linked accounts">{known ? "Found. Connected once, by signing in." : "No match. Treat as a stranger."}</Node>
        <Down />
        <Node title={`${s.person} · ${s.role}`}>May see: {s.can}</Node>
      </div>
      <div className={controls}>
        <Choice label="Message from" value={from} onChange={setFrom} options={(Object.keys(SENDERS) as (keyof typeof SENDERS)[]).map((value) => ({ value, label: SENDERS[value].label }))} />
      </div>
    </Frame>
  );
}

/** Where a memory was made decides where it may be read. */
export function MemoryDiagram() {
  const written = useNote() || FALLBACK;
  const [rule, setRule] = useState<"bucket" | "scoped">("scoped");
  const [place, setPlace] = useState<"dm" | "team">("team");
  const stores = [
    { title: "Your private memory", text: `“${written}”`, kind: "private" },
    { title: "#team memory", text: "Review moved to Friday.", kind: "channel" },
    { title: "Workspace playbook", text: "Quotes are valid for 30 days.", kind: "workspace" },
  ];
  const loads = (kind: string) => rule === "bucket" || kind === "workspace" || kind === (place === "dm" ? "private" : "channel");
  const leaked = rule === "bucket" && place === "team";
  return (
    <Frame caption="Your note from the top of the page, filed by where you said it.">
      <div className={canvas}>
        <div className="space-y-1.5">
          {stores.map((store) => (
            <Node key={store.title} tone={!loads(store.kind) ? "off" : store.kind === "private" && leaked ? "bad" : "good"} title={`${store.title} · ${loads(store.kind) ? "loaded" : "left out"}`}>
              {store.text}
            </Node>
          ))}
        </div>
        <Down />
        <Node title="What the model reads">{leaked ? "Everything, including what you said in private." : place === "dm" ? "Your note, plus what the whole workspace shares." : "What the channel and the workspace already know."}</Node>
      </div>
      <div className={controls}>
        <Choice label="Asked in" value={place} onChange={setPlace} options={[{ value: "dm", label: "Your DM" }, { value: "team", label: "#team" }]} />
        <Choice label="Memory" value={rule} onChange={setRule} options={[{ value: "bucket", label: "One bucket" }, { value: "scoped", label: "By place" }]} />
      </div>
    </Frame>
  );
}

// What the assistant has been set up to do, and what each person may do themselves.
const ACTIONS = [
  { name: "Read the #team notes", agent: true, sam: true, lead: true },
  { name: "Open the commission sheet", agent: true, sam: false, lead: true },
  { name: "Delete a deal they own", agent: false, sam: true, lead: true },
];

/** Whose permission an action borrows. */
export function KeysDiagram() {
  const [who, setWho] = useState<"sam" | "lead">("sam");
  const [rule, setRule] = useState<"bot" | "person" | "both">("bot");
  return (
    <Frame caption="A made-up team. Pink is something that ran and shouldn’t have.">
      <div className={canvas}>
        <ul className="space-y-1.5">
          {ACTIONS.map((a) => {
            const runs = rule === "bot" ? a.agent : rule === "person" ? a[who] : a.agent && a[who];
            const wrong = runs && !(a.agent && a[who]);
            return (
              <li key={a.name}>
                <Node tone={wrong ? "bad" : runs ? "good" : "off"} title={a.name}>
                  assistant {a.agent ? "allowed" : "not allowed"} · {who === "sam" ? "Sam" : "lead"} {a[who] ? "allowed" : "not allowed"} · <b className="font-semibold">{runs ? "runs" : "refused"}</b>
                </Node>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={controls}>
        <Choice label="Asking" value={who} onChange={setWho} options={[{ value: "sam", label: "Sam" }, { value: "lead", label: "Team lead" }]} />
        <Choice label="Check" value={rule} onChange={setRule} options={[{ value: "bot", label: "Bot" }, { value: "person", label: "Person" }, { value: "both", label: "Both" }]} />
      </div>
    </Frame>
  );
}

/** Two people in one thread: whose run is it? */
export function RunsDiagram() {
  const [mode, setMode] = useState<"join" | "queue">("join");
  const join = mode === "join";
  return (
    <Frame caption="The lead starts a job. Sam adds a line while it’s still running.">
      <div className={canvas}>
        <Node title="Lead: “Pull the team’s numbers”">Run 1 starts, with the lead’s permissions.</Node>
        <Down />
        <Node title="Sam: “and put the salaries in too”">Arrives mid-run.</Node>
        <Down />
        {join ? (
          <Node tone="bad" title="Fed into run 1">Sam’s words, the lead’s permissions. The salaries open.</Node>
        ) : (
          <Node tone="good" title="Waits, then starts run 2">Sam’s words, Sam’s permissions. The salaries stay shut.</Node>
        )}
      </div>
      <div className={controls}>
        <Choice label="A second person’s message" value={mode} onChange={setMode} options={[{ value: "join", label: "Joins the run" }, { value: "queue", label: "Gets its own" }]} />
      </div>
    </Frame>
  );
}

const SETUPS = {
  one: { label: "One bot", rows: [["Private things", "Can surface anywhere", "bad"], ["Permissions", "Whatever the bot’s key opens", "bad"], ["Team context", "Shared", "good"], ["To build", "An afternoon", "good"]] },
  each: { label: "One each", rows: [["Private things", "Stay with their owner", "good"], ["Permissions", "Each person’s own", "good"], ["Team context", "Split into copies", "bad"], ["To build", "Easy, then costly to run many", "bad"]] },
  scoped: { label: "Scoped", rows: [["Private things", "Left out of shared places", "good"], ["Permissions", "Bot’s and person’s, both", "good"], ["Team context", "Shared", "good"], ["To build", "Every read and tool needs checks", "bad"]] },
} as const;

/** Three honest options, side by side. */
export function SetupsDiagram() {
  const [setup, setSetup] = useState<keyof typeof SETUPS>("one");
  return (
    <Frame caption="Pink is what you pay with that choice.">
      <div className={canvas}>
        <dl className="space-y-1.5">
          {SETUPS[setup].rows.map(([k, v, tone]) => (
            <div key={k} className={`${tones[tone]} flex items-baseline justify-between gap-4 px-3.5 py-3 text-[13px] sm:text-sm`}>
              <dt className="shrink-0 font-semibold">{k}</dt>
              <dd className="text-right text-ink-soft">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={controls}>
        <Choice label="Setup" value={setup} onChange={setSetup} options={(Object.keys(SETUPS) as (keyof typeof SETUPS)[]).map((value) => ({ value, label: SETUPS[value].label }))} />
      </div>
    </Frame>
  );
}

const SKILLS = [
  { name: "renewal-quote", about: "How we write a renewal quote", level: "workspace" },
  { name: "weekly-report", about: "The Friday numbers, in our format", level: "workspace" },
  { name: "my-tone", about: "Short, no greetings", level: "Sam only" },
];
const ASKS = { quote: "Draft Acme’s renewal", report: "Do the Friday numbers", chat: "Thanks!" };

/** Only the catalogue is always read. A skill's body is loaded when a request calls for it. */
export function SkillsDiagram() {
  const [ask, setAsk] = useState<keyof typeof ASKS>("quote");
  const used = ask === "quote" ? "renewal-quote" : ask === "report" ? "weekly-report" : "";
  return (
    <Frame caption="Made-up skills. Names are cheap to carry; instructions are not.">
      <div className={canvas}>
        <Node title="Always in context">
          {SKILLS.map((s) => (
            <p key={s.name}>
              <span className="font-mono">{s.name}</span> · {s.about} <span className="text-ink-muted">({s.level})</span>
            </p>
          ))}
        </Node>
        <Down />
        <Node tone={used ? "good" : "off"} title={used ? `Loaded: ${used}` : "Nothing loaded"}>
          {used ? "The full instructions, for this run only." : "Saying thanks needs no manual."}
        </Node>
      </div>
      <div className={controls}>
        <Choice label="Sam asks" value={ask} onChange={setAsk} options={(Object.keys(ASKS) as (keyof typeof ASKS)[]).map((value) => ({ value, label: ASKS[value] }))} />
      </div>
    </Frame>
  );
}

/** Which stored login a call uses, and what the model gets to see of it. */
export function ConnectorDiagram() {
  const [who, setWho] = useState<"sam" | "lead">("sam");
  const [linked, setLinked] = useState<"yes" | "no">("yes");
  const name = who === "sam" ? "Sam" : "the lead";
  const own = linked === "yes";
  return (
    <Frame caption="The model picks a tool by name. The program picks the login.">
      <div className={canvas}>
        <Node title="The model sees">
          <span className="font-mono">search_mail ({name}’s inbox){own ? "" : ": not connected"}</span>
          <br />
          <span className="font-mono">search_crm (team account)</span>
        </Node>
        <Down />
        <Node title="The model asks">search_mail “Acme renewal”</Node>
        <Down />
        <Node tone={own ? "good" : "off"} title={own ? `Vault hands the program ${name}’s token` : "No token, no call"}>
          {own ? "Used for this one call. Never written into the prompt or the reply." : "It asks them to connect. It doesn’t borrow a colleague’s."}
        </Node>
      </div>
      <div className={controls}>
        <Choice label="Asking" value={who} onChange={setWho} options={[{ value: "sam", label: "Sam" }, { value: "lead", label: "Team lead" }]} />
        <Choice label="Their mail" value={linked} onChange={setLinked} options={[{ value: "yes", label: "Connected" }, { value: "no", label: "Not connected" }]} />
      </div>
    </Frame>
  );
}

const LEVELS = {
  Skills: ["Shared playbooks, added by admins", "Personal habits", "A personal one can’t override a shared one with the same name."],
  Connectors: ["The team’s CRM account", "Your own inbox and calendar", "Calls use the one the tool is labelled with."],
  Access: ["What the assistant’s role allows", "What your role allows", "The narrower of the two."],
  Memory: ["Facts the team agreed to share", "What you asked it to remember", "Private is left out of shared rooms."],
  Approvals: ["Actions that always ask", "Things you’ve chosen to allow", "The workspace’s hard limits win."],
};

/** Every part has two levels, and needs a rule for when they disagree. */
export function LevelsDiagram() {
  const [part, setPart] = useState<keyof typeof LEVELS>("Skills");
  const [team, mine, wins] = LEVELS[part];
  return (
    <Frame caption="Write the third box down before you write the code.">
      <div className={canvas}>
        <div className="grid grid-cols-2 gap-1.5">
          <Node title="Workspace">{team}</Node>
          <Node title="Personal">{mine}</Node>
        </div>
        <Down />
        <Node tone="good" title="When they meet">{wins}</Node>
      </div>
      <div className={controls}>
        <Choice label="Part" value={part} onChange={setPart} options={(Object.keys(LEVELS) as (keyof typeof LEVELS)[]).map((value) => ({ value, label: value }))} />
      </div>
    </Frame>
  );
}

const PICKS = {
  python: { label: "Python, own the state", name: "Pydantic AI", url: "https://pydantic.dev/docs/ai/overview/", why: "A typed library for the model and tool loop, with approval for tools that need it. Identity, logins and permissions stay yours." },
  eve: { label: "TypeScript, on Vercel", name: "eve", url: "https://vercel.com/docs/frameworks/agents/eve", why: "A framework where the agent is a folder of files. Its connections can hold the agent’s own login or each user’s. Runs on Vercel or your own Node server." },
  mastra: { label: "TypeScript, shared threads", name: "Mastra", url: "https://mastra.ai/docs", why: "Memory threads several people can share, SKILL.md skills, and per-user connector logins, which were in public beta when I looked." },
  claude: { label: "Files and shell work", name: "Claude Agent SDK", url: "https://code.claude.com/docs/en/agent-sdk/overview", why: "Claude Code’s loop as a library, with skills, permissions and sessions. Keeping one tenant away from another is your job." },
  openai: { label: "Small and simple", name: "OpenAI Agents SDK", url: "https://openai.github.io/openai-agents-python/", why: "A light library in Python or TypeScript that can pause a run for approval and resume it." },
  graph: { label: "Long, branching jobs", name: "LangGraph", url: "https://docs.langchain.com/oss/python/langgraph/overview", why: "A low-level runtime for long-running work with saved state and interrupts. You draw the control flow yourself." },
};

/** Where to start, depending on what you already have. */
export function PickerDiagram() {
  const [pick, setPick] = useState<keyof typeof PICKS>("python");
  const p = PICKS[pick];
  return (
    <Frame caption="Checked against each project’s docs in December 2026. These move fast.">
      <div className={canvas}>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {(Object.keys(PICKS) as (keyof typeof PICKS)[]).map((key) => (
            <button key={key} type="button" aria-pressed={pick === key} onClick={() => setPick(key)} className="min-h-12 rounded-lg border border-neutral-200 bg-white px-3.5 text-left text-[13px] aria-pressed:border-sky-500 aria-pressed:bg-sky-400/10 dark:border-white/10 dark:bg-[#1a1a1a] dark:aria-pressed:border-sky-500 dark:aria-pressed:bg-sky-400/10">
              {PICKS[key].label}
            </button>
          ))}
        </div>
        <Down />
        <Node tone="good" title={`Start with ${p.name}`}>
          {p.why} <a href={p.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Docs</a>
        </Node>
      </div>
    </Frame>
  );
}
