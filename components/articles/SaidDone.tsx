"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Frame, button, mono, stage } from "./Demo";

// The reader's own words, carried down the page from the first box to every list after it.
// Kept for the tab, so a reload halfway down doesn't lose them.
const KEY = "said-done";
const listeners = new Set<() => void>();
let words: string | null = null;
const read = () => {
  if (words === null) {
    try {
      words = sessionStorage.getItem(KEY) ?? "";
    } catch {
      words = "";
    }
  }
  return words;
};
const say = (text: string) => {
  words = text.trim();
  try {
    sessionStorage.setItem(KEY, words);
  } catch {
    // Private windows can refuse. The words still last until a reload.
  }
  listeners.forEach((listener) => listener());
};
const useWords = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => "",
  );
const FALLBACK = "call mum";

// How long each answer takes, in milliseconds. The second one has to look first.
const QUICK = 800;
const LOOKED = 2200;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

const mine = "ml-auto w-fit max-w-[85%] text-pretty rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] leading-snug text-paper [overflow-wrap:anywhere]";
const theirs = "w-fit max-w-[85%] text-pretty rounded-2xl rounded-bl-md bg-neutral-200 px-4 py-2.5 text-[15px] leading-snug [overflow-wrap:anywhere] dark:bg-[#2a2a2a]";

function Waiting({ label }: { label: string }) {
  return (
    <p className="px-1 py-2.5 text-[13px] text-ink-muted">
      <span className="motion-safe:animate-pulse">{label}</span>
    </p>
  );
}

/** A plain ruled list. Blank lines stay blank, so an empty one looks empty. */
function List({ title, items, lines = 3 }: { title: string; items: string[]; lines?: number }) {
  return (
    <div className={`${stage} px-4 pb-4 pt-3.5 sm:px-6 sm:pb-6 sm:pt-5`}>
      <div className="flex items-baseline justify-between">
        <h3 className="text-[15px] font-semibold">{title}</h3>
        <span className={mono}>{items.length}</span>
      </div>
      <ul className="mt-2" aria-label={items.length ? title : `${title}: empty`}>
        {Array.from({ length: Math.max(lines, items.length) }, (_, i) => (
          <li key={i} aria-hidden={!items[i] && i > 0} className="flex min-h-12 items-center gap-3 border-b text-[15px] last:border-0">
            {!items.length && i === 0 && <span className="text-ink-muted">No reminders</span>}
            {items[i] && (
              <span className="walk-up !flex w-full items-center gap-3 py-2">
                <span aria-hidden="true" className="size-4 shrink-0 rounded-full border-[1.5px] border-ink-muted" />
                <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">{items[i]}</span>
                <span className="shrink-0 text-[13px] text-ink-muted">Mondays</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The reader asks for a reminder and is told it is done. Nothing here hints at a problem. */
export function AskOnce() {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => setDone(true), QUICK);
    return () => clearTimeout(timer);
  }, [sent]);

  return (
    <Frame caption="Nothing you type leaves your browser.">
      <div className={`${stage} flex min-h-56 flex-col justify-end gap-3 p-3 sm:p-5`}>
        <div role="status" className="space-y-3">
          {sent && <p className={mine}>Remind me every Monday to {sent}</p>}
          {sent && (done ? <p className={theirs}>Done! I’ll remind you every Monday.</p> : <Waiting label="Typing…" />)}
        </div>
        {!sent && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const text = draft.trim() || FALLBACK;
              say(text);
              setSent(text);
            }}
          >
            <label htmlFor="ask-once" className="block px-1 text-[15px]">
              Remind me every Monday to
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="ask-once"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  // Shared as it is typed, in case they read on without pressing Send.
                  say(e.target.value);
                }}
                placeholder={FALLBACK}
                maxLength={60}
                autoComplete="off"
                className="h-12 min-w-0 flex-1 rounded-xl border border-neutral-300 bg-white px-4 text-base outline-none placeholder:text-neutral-400 focus:border-ink dark:border-white/15 dark:bg-[#1a1a1a]"
              />
              <button type="submit" className="h-12 rounded-xl bg-ink px-5 text-sm font-medium text-paper">
                Send
              </button>
            </div>
          </form>
        )}
      </div>
    </Frame>
  );
}

/** Where the reader would look. */
export function YourList() {
  return (
    <Frame caption="Your reminders, right now.">
      <List title="Your reminders" items={[]} />
    </Frame>
  );
}

/** Where it went. */
export function ItsList() {
  const text = useWords();
  return (
    <Frame caption={text ? "The reminder you asked for." : "Its list, with a reminder in it."}>
      <List title="The assistant’s reminders" items={[text || FALLBACK]} />
    </Frame>
  );
}

/** The same request with one list in the room. It reads, asks, and is slower. */
export function AskAgain() {
  const text = useWords() || FALLBACK;
  const [act, setAct] = useState<"idle" | "looking" | "asks" | "done">("idle");
  const yes = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (act !== "looking") return;
    const timer = setTimeout(() => {
      setAct("asks");
      requestAnimationFrame(() => yes.current?.focus({ preventScroll: true }));
    }, LOOKED);
    return () => clearTimeout(timer);
  }, [act]);

  return (
    <Frame caption={act === "done" ? `The first answer took ${seconds(QUICK)}. This one took ${seconds(LOOKED)}, and it needed you.` : "One list now. It’s yours."}>
      <List title="Your reminders" items={act === "done" ? [text] : []} lines={2} />
      <div className={`${stage} flex min-h-[19rem] flex-col justify-between gap-3 p-3 sm:p-5`}>
        <div role="status" className="space-y-3">
          {act !== "idle" && <p className={mine}>Remind me every Monday to {text}</p>}
          {act === "looking" && <Waiting label="Reading your list…" />}
          {(act === "asks" || act === "done") && <p className={theirs}>It’s not in your list yet. Shall I add it?</p>}
          {act === "done" && <p className={mine}>Yes</p>}
          {act === "done" && <p className={theirs}>Done. It’s up there.</p>}
        </div>
        {act !== "looking" && (
          <div className={act === "done" ? "text-center" : ""}>
            {act === "done" ? (
              <button type="button" onClick={() => setAct("idle")} className={button}>
                Ask once more
              </button>
            ) : (
              <button
                ref={yes}
                type="button"
                onClick={() => setAct(act === "idle" ? "looking" : "done")}
                className="min-h-12 w-full rounded-xl bg-ink px-5 py-3 text-sm font-medium text-paper [overflow-wrap:anywhere]"
              >
                {act === "idle" ? `Remind me every Monday to ${text}` : "Yes, add it"}
              </button>
            )}
          </div>
        )}
      </div>
    </Frame>
  );
}

const MORE = ["pay the rent", "book the train", "take the bins out", "buy a birthday card", "renew the passport", "back up the laptop"];
// Which updates break the patch. Not all of them, so the reader can't be sure either.
const BREAKS = [true, false, true, true, false];

function Column({ title, items, lost }: { title: string; items: string[]; lost?: boolean }) {
  return (
    <div className={`${stage} min-w-0 px-3 py-3 sm:px-4 sm:py-4`}>
      <h3 className="text-[13px] font-semibold sm:text-[15px]">{title}</h3>
      <ul className="mt-1.5 min-h-44">
        {items.slice(lost ? -3 : -4).map((item) => (
          <li key={item} className="border-b py-2.5 text-[13px] leading-snug last:border-0 sm:text-[15px]">
            <span className="walk-up !block truncate">{item}</span>
          </li>
        ))}
        {lost && (
          <li className="py-2.5 text-[13px] leading-snug text-pink-600 sm:text-[15px] dark:text-pink-400">
            <span className="walk-up !block">{items.length ? "nothing new" : "No reminders"}</span>
          </li>
        )}
      </ul>
    </div>
  );
}

/** The reader keeps two lists matching with patches, then installs an update like anyone would. */
export function PatchIt() {
  const first = useWords() || FALLBACK;
  const [added, setAdded] = useState<string[]>([]);
  // How many of the assistant's reminders have made it across.
  const [across, setAcross] = useState(0);
  const [patches, setPatches] = useState(0);
  const [version, setVersion] = useState(1);
  const [works, setWorks] = useState(false);
  const [act, setAct] = useState<"ready" | "updating" | "updated">("ready");

  const its = [first, ...added];
  const missing = across < its.length;

  useEffect(() => {
    if (act !== "updating") return;
    const timer = setTimeout(() => {
      if (BREAKS[(version - 1) % BREAKS.length]) setWorks(false);
      setVersion(version + 1);
      setAct("updated");
    }, 1300);
    return () => clearTimeout(timer);
  }, [act, version]);

  const ask = () => {
    const pool = MORE.filter((item) => item !== first);
    const next = pool.find((item) => !added.includes(item)) ?? `${pool[added.length % pool.length]} (${added.length})`;
    setAdded([...added, next]);
    if (works) setAcross(its.length + 1);
    setAct("ready");
  };
  const patch = () => {
    setAcross(its.length);
    setPatches(patches + 1);
    setWorks(true);
    setAct("ready");
  };

  const message =
    act === "updating"
      ? "Updating…"
      : act === "updated"
        ? "Updated. Everything looks fine."
        : missing
          ? patches
            ? "It said done. Look at your list."
            : "It’s in one list. You look at the other."
          : added.length > 0 && patches < 3
            ? "Both lists match."
            : patches >= 3
              ? `That’s patch number ${patches}. We got past twenty.`
              : "That fixed it.";
  const main = "min-h-11 rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-paper";
  const second = "min-h-11 rounded-xl border border-neutral-300 px-5 py-2.5 text-sm transition-colors hover:border-ink-muted dark:border-white/15";

  return (
    <Frame caption="Some updates are harmless. You can’t tell which from here.">
      <div className="grid grid-cols-2 gap-1.5">
        <Column title="The assistant’s" items={its} />
        <Column title="Yours" items={its.slice(0, across)} lost={missing} />
      </div>
      <div className={`${stage} flex min-h-48 flex-col justify-between gap-4 p-4 text-center sm:min-h-44`}>
        <div className={`${mono} flex justify-between`}>
          <span>assistant v{version}</span>
          <span>{patches} {patches === 1 ? "patch" : "patches"}</span>
        </div>
        <p role="status" className="text-balance text-lg font-semibold leading-snug tracking-tight">{message}</p>
        <div className="flex min-h-11 flex-wrap justify-center gap-2">
          {act !== "updating" &&
            (missing ? (
              <button type="button" onClick={patch} className={main}>
                {patches ? "Patch it again" : "Write a patch to copy it across"}
              </button>
            ) : (
              <>
                {act === "ready" && patches > 0 && (
                  <button type="button" onClick={() => setAct("updating")} className={main}>
                    Update to v{version + 1}
                  </button>
                )}
                <button type="button" onClick={ask} className={act === "updated" ? main : second}>
                  Ask for another
                </button>
              </>
            ))}
        </div>
      </div>
    </Frame>
  );
}
