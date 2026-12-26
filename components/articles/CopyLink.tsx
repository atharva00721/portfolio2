"use client";

import { useRef, useState } from "react";
import { Check, Link2 } from "lucide-react";

export default function CopyLink() {
  const [status, setStatus] = useState("");
  const timer = useRef(0);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setStatus("Link copied");
    } catch {
      setStatus("Copy failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] text-ink-soft transition-colors hover:border-ink-muted hover:text-ink"
    >
      {status === "Link copied" ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
      <span aria-live="polite">{status || "Copy link"}</span>
    </button>
  );
}
