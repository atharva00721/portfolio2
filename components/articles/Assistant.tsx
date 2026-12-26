"use client";

import { useRef, useState } from "react";
import { Frame, badBox, card, goodBox, mono, stage } from "./Demo";

const said = "w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px]";
const them = `${said} self-start rounded-bl-sm bg-neutral-200 dark:bg-[#2a2a2a]`;
const you = `${said} self-end rounded-br-sm bg-ink text-paper`;
const primary = "h-11 w-full rounded-lg bg-ink text-sm font-medium text-paper";

/** The reader is handed a zero, against the clock, then a slip that explains itself. */
export function Zero() {
  const [round, setRound] = useState(0);
  const [act, setAct] = useState<"ask" | "slip" | "none" | "look">("ask");
  const [took, setTook] = useState("");
  const since = useRef(0);
  const main = useRef<HTMLButtonElement>(null);
  const slip = round ? "Couldn’t count them. I don’t recognise this kind of deal." : "Open deals: 0";
  const answered = act === "none" || act === "look";
  const result =
    act === "look"
      ? round
        ? `Ten, in ${took} seconds. The slip told you to look, so you looked.`
        : `Ten, in ${took} seconds. Well caught. Nothing on that slip told you to check.`
      : round
        ? `${took} seconds, and there are ten. This time the slip did warn you.`
        : `${took} seconds! Very fast. There are ten.`;

  const choose = (pick: "none" | "look", now: number) => {
    setTook(((now - since.current) / 1000).toFixed(1));
    setAct(pick);
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  };
  const step = (now: number) => {
    if (act === "ask") {
      since.current = now;
      setAct("slip");
    } else {
      setRound(round ? 0 : 1);
      setAct("ask");
    }
  };
  return (
    <Frame caption={round ? "Same tool, same ten deals. Only the slip is different." : "The boss is waiting, and somebody is timing you."}>
      <div className={`${stage} flex min-h-[25rem] flex-col p-3 sm:min-h-[21rem] sm:p-5`}>
        <div className="flex flex-1 flex-col gap-3">
          <p className={them}>How many deals do we have open?</p>
          {act !== "ask" && (
            <div className={`${card} walk-up self-center border-dashed px-5 py-3 text-center`}>
              <p className={mono}>from the tool</p>
              <p className="mt-1 text-balance font-serif text-xl italic leading-snug">{slip}</p>
            </div>
          )}
          {answered && <p className={you}>{act === "none" ? "None at the moment!" : "One second, I’ll look myself."}</p>}
        </div>
        <div role="status">
          {answered && <p className={`mt-4 rounded-lg px-4 py-3 text-[13px] leading-relaxed ${act === "look" ? goodBox : badBox}`}>{result}</p>}
        </div>
        {act === "slip" ? (
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {([["none", "None at the moment!"], ["look", "One second, I’ll look myself."]] as const).map(([pick, text]) => (
              <button key={pick} type="button" onClick={(e) => choose(pick, e.timeStamp)} className={`${card} min-h-11 px-4 py-2.5 text-left text-sm transition-colors hover:border-ink-muted`}>
                {text}
              </button>
            ))}
          </div>
        ) : (
          <button ref={main} type="button" onClick={(e) => step(e.timeStamp)} className={`${primary} mt-3`}>
            {act === "ask" ? (round ? "Ask the tool again" : "Ask the tool") : round ? "Start over" : "Now fix the slip"}
          </button>
        )}
      </div>
    </Frame>
  );
}
