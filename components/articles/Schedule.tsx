"use client";

import { useState } from "react";
import { Compare, Slider, Toggle, badBox, card, goodBox, mono } from "./Demo";

function time(minutes: number) {
  return `${10 + Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export function Schedule() {
  const [start, setStart] = useState(30);
  const [buffer, setBuffer] = useState(false);
  const [guides, setGuides] = useState(true);
  const end = buffer ? 55 : 40;
  const overlap = Math.max(0, Math.min(end, start + 30) - start);
  const at = (minutes: number) => `${(100 * minutes) / 90}%`;
  const line = "absolute inset-y-0 border-l";

  const timeline = (saved: boolean) => (
    <div className={`${card} px-3 py-3`} aria-hidden="true">
      <div className={`${mono} relative h-4 text-[10px]`}>
        {[0, 30, 60, 90].map((m) => (
          <span key={m} className={`absolute ${m === 0 ? "" : m === 90 ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: at(m) }}>
            {time(m)}
          </span>
        ))}
      </div>
      <div className="relative mt-2 h-24">
        {guides && [end, start].map((m, i) => <span key={i} className={`${line} border-dashed border-sky-400/70`} style={{ left: at(m) }} />)}
        <span className="absolute top-1 grid h-9 place-items-center rounded-md bg-neutral-200 text-[11px] dark:bg-white/10" style={{ width: at(40) }}>
          Station
        </span>
        {buffer && (
          <span className="absolute top-1 grid h-9 place-items-center border border-dashed border-neutral-400 font-mono text-[9px]" style={{ left: at(40), width: at(15) }}>
            +15
          </span>
        )}
        <span
          className={`absolute bottom-1 grid h-9 place-items-center rounded-md text-[11px] transition-[left] duration-200 ${!saved ? "border border-dashed border-neutral-400 text-ink-muted" : overlap ? badBox : goodBox}`}
          style={{ left: at(start), width: at(30) }}
        >
          Airport
        </span>
        {saved && overlap > 0 && <span className="absolute inset-y-0 bg-pink-500/20" style={{ left: at(start), width: at(overlap) }} />}
      </div>
    </div>
  );

  return (
    <Compare
      caption="Two trips can start at different times and still need the car at once."
      wrong={{
        setting: "check: pickup times",
        body: timeline(start !== 0),
        note:
          start === 0
            ? "Refused. Both start at 10:00."
            : overlap
              ? `Saved, with a ${overlap} minute clash.`
              : "Saved. No clash this time.",
      }}
      right={{
        setting: "check: whole trips",
        body: timeline(overlap === 0),
        note: overlap ? `Refused. The car isn’t free until ${time(end)}.` : `Saved. The car is free by ${time(end)}.`,
      }}
      controls={
        <>
          <Slider label="Airport pickup" shown={`${time(start)} – ${time(start + 30)}`} min={0} max={60} step={5} value={start} onChange={(e) => setStart(e.target.valueAsNumber)} />
          <div className="mt-3 flex flex-wrap justify-between gap-3">
            <Toggle label="Keep 15 min between trips" checked={buffer} onChange={setBuffer} />
            <Toggle label="Show guides" checked={guides} onChange={setGuides} />
          </div>
        </>
      }
    />
  );
}
