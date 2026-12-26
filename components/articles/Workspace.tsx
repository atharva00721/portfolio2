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
