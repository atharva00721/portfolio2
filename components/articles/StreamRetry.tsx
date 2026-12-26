"use client";

import { useEffect, useState } from "react";

const DEFAULT = 15;

function Panel({ remembers }: { remembers: boolean }) {
  const [value, setValue] = useState(DEFAULT);
  const [touched, setTouched] = useState(false);
  const [step, setStep] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const streaming = attempt > 0 && step < (attempt === 1 ? 2 : 3);
  const failed = attempt === 1 && step === 2;
  const complete = step === 3;

  useEffect(() => {
    if (!streaming) return;
    const id = setTimeout(() => setStep((s) => s + 1), 1600);
    return () => clearTimeout(id);
  }, [streaming, step]);

  const run = () => {
    if (failed) {
      if (!remembers || !touched) setValue(DEFAULT);
      setAttempt(2);
    } else {
      setValue(DEFAULT);
      setTouched(false);
      setAttempt(1);
    }
    setStep(0);
  };

  const status = !attempt ? "Idle" : failed ? "Stream failed" : complete ? "Complete" : "Receiving";

  return (
    <div className="rounded-xl border p-4">
      <div className="flex justify-between text-xs text-ink-muted">
        <span>{remembers ? "Remembers your edit" : "Newest message wins"}</span>
        <span aria-live="polite">{status}</span>
      </div>
      <label className={`mt-6 block transition-opacity ${attempt ? "" : "opacity-30"}`}>
        <span className="flex justify-between text-sm">
          Airflow <span className="font-mono tabular-nums">{value}%</span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          disabled={!attempt}
          onChange={(e) => {
            setValue(Number(e.target.value));
            setTouched(true);
          }}
          className="mt-2 w-full accent-current"
        />
      </label>
      <button
        type="button"
        disabled={!complete}
        className="mt-3 w-full rounded-lg bg-ink py-2 text-sm text-paper transition-opacity disabled:opacity-25"
      >
        Apply
      </button>
      <button
        type="button"
        onClick={run}
        disabled={streaming}
        className="mt-2 w-full rounded-lg border py-2 text-sm disabled:opacity-40"
      >
        {failed ? "Retry" : attempt ? "Start over" : "Start stream"}
      </button>
    </div>
  );
}

export default function StreamRetry() {
  return (
    <figure className="my-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <Panel remembers={false} />
        <Panel remembers />
      </div>
      <figcaption className="mt-3 text-xs text-ink-muted">A browser simulation of the behaviour.</figcaption>
    </figure>
  );
}
