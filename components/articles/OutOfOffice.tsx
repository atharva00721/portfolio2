"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Frame, Toggle, button, mono, stage } from "./Demo";

const FALLBACK = "Away till Monday. Not checking mail.";
let message = "";
const listeners = new Set<() => void>();
const write = (text: string) => {
  message = text.trim();
  listeners.forEach((listener) => listener());
};
const useMessage = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => message,
    () => "",
  ) || FALLBACK;

type Mail = { id: number; from: "You" | "Dana" | "Priya"; text: string };
const FULL = 200;
/** Which arrival is Priya's real question. */
const PRIYA = 4;
const main = "min-h-12 rounded-xl bg-ink px-5 text-sm font-medium text-paper";

function mail(id: number, words: string): Mail {
  if (id === 0) return { id, from: "Dana", text: "Quick question about Friday?" };
  if (id === PRIYA) return { id, from: "Priya", text: "Still on for 9am tomorrow?" };
  // Priya gets the auto-reply too. After that it is replies to replies.
  if (id === PRIYA + 1) return { id, from: "You", text: words };
  const n = id > PRIYA ? id - 2 : id;
  return n % 2 ? { id, from: "You", text: words } : { id, from: "Dana", text: "I’m away too! Back Monday." };
}

/** The reader turns on a perfectly reasonable auto-reply. */
export function AutoReply() {
  const words = useMessage();
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<"off" | "on" | "stopped">("off");
  const [mails, setMails] = useState<Mail[]>([]);
  const [began, setBegan] = useState(0);
  const [ran, setRan] = useState(0);
  const full = mails.length >= FULL;
  const running = state === "on" && !full;

  useEffect(() => {
    if (!running) return;
    // Each round trip is a little quicker than the one before.
    const wait = mails.length ? Math.max(45, 900 * 0.87 ** mails.length) : 400;
    const timer = setTimeout(() => {
      setMails([...mails, mail(mails.length, words)]);
      setRan((performance.now() - began) / 1000);
    }, wait);
    return () => clearTimeout(timer);
  }, [running, mails, words, began]);

  const sent = mails.filter((m) => m.from === "You").length;
  const over = Math.max(0, mails.length - 1 - PRIYA);
  const buried = mails.length > PRIYA;
  const done = state === "stopped" || full;

  return (
    <Frame caption="Dana has an out-of-office too.">
      {state === "off" ? (
        <form
          className={`${stage} flex min-h-96 flex-col justify-center px-4 py-6 sm:px-6`}
          onSubmit={(e) => {
            e.preventDefault();
            write(draft);
            setMails([]);
            setBegan(performance.now());
            setState("on");
          }}
        >
          <label htmlFor="ooo" className="text-[15px]">You’re off. Write your out-of-office.</label>
          <textarea
            id="ooo"
            rows={2}
            maxLength={70}
            value={draft}
            placeholder={FALLBACK}
            onChange={(e) => {
              setDraft(e.target.value.replace(/\n/g, " "));
              write(e.target.value);
            }}
            className="mt-3 w-full resize-none rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none placeholder:text-neutral-400 focus:border-ink dark:border-white/15 dark:bg-[#1a1a1a]"
          />
          <button type="submit" className={`${main} mt-3`}>Turn it on</button>
        </form>
      ) : (
        <div className={`${stage} min-h-96 px-3 py-3 sm:px-5`}>
          <div className={`${mono} flex justify-between border-b pb-2`}>
            <span>Inbox</span>
            <span className="tabular-nums">{full ? "mailbox full" : `${mails.length} ${mails.length === 1 ? "email" : "emails"}`}</span>
          </div>
          <ul aria-label="Newest first" className="h-[21rem] overflow-hidden">
            {mails.slice(-6).reverse().map((m) => (
              <li key={m.id} className={`${mails.length < 16 ? "walk-up !flex" : "flex"} h-14 items-center gap-3 border-b text-sm ${m.from === "Priya" ? "text-sky-700 dark:text-sky-400" : ""}`}>
                <span className="w-11 shrink-0 font-semibold">{m.from}</span>
                <span className="min-w-0 truncate text-ink-soft">{m.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className={`${stage} flex min-h-36 flex-col items-center justify-center gap-2.5 px-4 py-5 text-center`}>
        <div role="status">
          {done && (
            <>
              <p className="text-balance text-xl font-semibold leading-snug tracking-tight">
                {sent
                  ? `Your out-of-office wrote ${sent} ${sent === 1 ? "email" : "emails"} in ${Math.max(1, Math.round(ran))} ${Math.round(ran) <= 1 ? "second" : "seconds"}.`
                  : "You turned it off before it wrote a thing."}
              </p>
              <p className="mt-2 text-balance text-sm text-ink-muted">
                {full
                  ? "Nothing else can get in now, including Priya asking again."
                  : buried
                    ? over ? `Priya asked about 9am. It’s under ${over} other ${over === 1 ? "email" : "emails"}.` : "Priya asked about 9am. You stopped just in time to see it."
                    : sent ? "You pulled the plug before anything got buried. You’ve done this before." : "Cautious. Dana will have to wait."}
              </p>
            </>
          )}
          {state === "off" && <p className="text-sm text-ink-muted">It’s only polite.</p>}
        </div>
        {running && <button type="button" onClick={() => setState("stopped")} className={`${main} w-full max-w-xs`}>Turn it off</button>}
        {done && <button type="button" onClick={() => setState("off")} className={button}>Go on holiday again</button>}
      </div>
    </Frame>
  );
}

/** The old fix, and the person it shuts out. */
export function SkipMachines() {
  const words = useMessage();
  const [skip, setSkip] = useState(false);
  const [count, setCount] = useState(1);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // The count starts when the reader can watch it.
  useEffect(() => {
    if (!box.current) return;
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (skip || !seen) return;
    const timer = setInterval(() => setCount((n) => Math.min(999, n + 1)), 250);
    return () => clearInterval(timer);
  }, [skip, seen]);

  const rows = [
    { from: "Dana’s out-of-office", text: "I’m away too! Back Monday.", did: skip ? "no reply" : `replied ${count} times`, wrong: !skip },
    { from: "Priya’s assistant", text: "Priya asked me to check. Are you still on for 9am?", did: skip ? "no reply" : "told it you’re away", wrong: skip },
  ];

  return (
    <Frame caption="Both arrived marked automatic. One was Priya asking.">
      <div ref={box} className={`${stage} px-4 py-1 sm:px-5`}>
        <ul className="divide-y">
          {rows.map((row) => (
            <li key={row.from} className="py-4">
              <p className="text-sm font-semibold">{row.from}</p>
              <p className="mt-0.5 text-[15px] leading-snug text-ink-soft">{row.text}</p>
              <p className={`mt-2 font-mono text-[11px] tabular-nums ${row.wrong ? "text-pink-600 dark:text-pink-400" : "text-ink-muted"}`}>{row.did}</p>
            </li>
          ))}
        </ul>
        <p className="border-t py-3 text-sm text-ink-muted [overflow-wrap:anywhere]">Your reply: “{words}”</p>
      </div>
      <div className={`${stage} flex min-h-32 flex-col items-center justify-center gap-3 px-4 py-4 text-center`}>
        <Toggle label="Don’t answer automatic mail" checked={skip} onChange={(value) => { setSkip(value); setCount(1); }} />
        <p role="status" className="text-balance text-lg font-semibold leading-snug tracking-tight">
          {skip ? "No loop. No answer for Priya either." : "Priya knows you’re away. Dana’s machine and yours are still at it."}
        </p>
      </div>
    </Frame>
  );
}
