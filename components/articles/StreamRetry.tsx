"use client";

import { useEffect, useState } from "react";
import { Compare, Slider, badBox, button, card, goodBox } from "./Demo";

const DEFAULT = 15;

// One stream and one thumb, fed to two renderers that only differ on retry.
export default function StreamRetry() {
  const [edit, setEdit] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const streaming = attempt > 0 && step < (attempt === 1 ? 2 : 3);
  const failed = attempt === 1 && step === 2;
  const complete = step === 3;
  const arrived = attempt === 2 || step > 0;

  useEffect(() => {
    if (!streaming) return;
    const id = setTimeout(() => setStep((s) => s + 1), step === 0 ? 700 : attempt === 1 ? 4000 : 1200);
    return () => clearTimeout(id);
  }, [streaming, step, attempt]);

  // Moving the slider after the retry is a fresh edit, so both sides follow it again.
  const [editedAfterRetry, setEditedAfterRetry] = useState(false);

  // What each side sent when Apply was pressed: [newest wins, keeps edit].
  const [applied, setApplied] = useState<(number | null)[]>([null, null]);

  const run = () => {
    setApplied([null, null]);
    if (failed) setAttempt(2);
    else {
      setEdit(null);
      setEditedAfterRetry(false);
      setAttempt(1);
    }
    setStep(0);
  };

  const touched = edit !== null;
  const resent = attempt === 2 && step > 0;
  const lost = resent && touched && edit !== DEFAULT && !editedAfterRetry;

  const status = !attempt
    ? "Waiting to start."
    : failed
      ? "Connection dropped."
      : !complete
        ? attempt === 1
          ? "Receiving."
          : "Sending it all again."
        : null;

  const screen = (remembers: boolean) => {
    const side = remembers ? 1 : 0;
    const value = !remembers && lost ? DEFAULT : (edit ?? DEFAULT);
    return (
      <div className={`${card} p-3`}>
        <div className={`transition-opacity ${arrived ? "" : "opacity-20"}`}>
          <Slider
            label="Airflow"
            shown={`${value}%`}
            aria-label={`Airflow, ${remembers ? "keeps edit" : "newest wins"}`}
            min={0}
            max={100}
            value={value}
            disabled={!arrived}
            onChange={(e) => {
              setEdit(e.target.valueAsNumber);
              setApplied([null, null]);
              if (resent) setEditedAfterRetry(true);
            }}
          />
        </div>
        <button
          type="button"
          disabled={!complete}
          onClick={() => setApplied((all) => all.map((old, i) => (i === side ? value : old)))}
          className={`mt-3 w-full rounded-lg py-1.5 text-[13px] ${
            complete ? (!remembers && lost ? badBox : goodBox) : "border border-dashed text-ink-muted"
          }`}
        >
          {complete ? (applied[side] === null ? "Apply" : `Applied ${applied[side]}%`) : failed ? "Apply locked" : "Waiting for stream"}
        </button>
      </div>
    );
  };

  const hint = !attempt
    ? "Start, then drag a slider before it drops."
    : failed
      ? touched
        ? `You chose ${edit}%. Now retry.`
        : "Move a slider, then retry."
      : attempt === 1
        ? "Drag it while the button is still waiting."
        : complete
          ? touched
            ? "Now press Apply on each."
            : "Untouched, so both take 15%."
          : "Retrying.";

  return (
    <Compare
      caption="A browser simulation. Both sliders are the same thumb, and only the retry rule differs."
      wrong={{
        setting: "retry: newest wins",
        body: screen(false),
        note: status ?? (lost ? `Back to 15%. Your ${edit}% is gone.` : "The default wins."),
      }}
      right={{
        setting: "retry: keeps edit",
        body: screen(true),
        note: status ?? (touched ? `Still your ${edit}%.` : "Takes the default."),
      }}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-ink-soft">{hint}</p>
          <button type="button" onClick={run} disabled={streaming} className={button}>
            {failed ? "Retry" : attempt ? "Start over" : "Start stream"}
          </button>
        </div>
      }
    />
  );
}
