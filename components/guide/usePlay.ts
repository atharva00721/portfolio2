"use client";

import { useEffect, useState } from "react";

/** Walks through `length` steps when asked. Nothing moves until the reader presses play. */
export function usePlay(length: number, ms = 1400, holdAt = -2) {
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const last = length - 1;
  const running = playing && at < last && at !== holdAt;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setAt((i) => i + 1), at < 0 ? 0 : ms);
    return () => clearTimeout(t);
  }, [running, at, ms]);

  return {
    at,
    running,
    done: at >= last,
    toggle: () => {
      if (at >= last) setAt(-1);
      setPlaying(!running);
    },
    go: (i: number) => {
      setPlaying(false);
      setAt(Math.max(-1, Math.min(last, i)));
    },
    next: () => setAt((i) => Math.min(last, i + 1)),
  };
}
