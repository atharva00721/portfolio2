"use client";

import { useEffect, useRef, useState } from "react";

/** Stays at the top: which chapter you are in, and how far through the guide. */
export default function ChapterBar({ chapters }: { chapters: { id: string; label: string }[] }) {
  const [active, setActive] = useState("");
  const [read, setRead] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const article = document.querySelector("article");
      if (!article) return;
      const { top, height } = article.getBoundingClientRect();
      const distance = height - window.innerHeight;
      setRead(distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 1);
      let current = "";
      for (const { id } of chapters) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.3) current = id;
      }
      setActive(current);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [chapters]);

  // Keep the current chapter visible in the bar without moving the page.
  useEffect(() => {
    const ol = list.current;
    const link = ol?.querySelector<HTMLElement>("[aria-current]");
    if (ol && link) ol.scrollTo({ left: link.offsetLeft - (ol.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Chapters" className="sticky top-0 z-40 border-y bg-paper/95 backdrop-blur">
      <ol ref={list} className="relative mx-auto flex w-fit max-w-full gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none]">
        {chapters.map((c, i) => (
          <li key={c.id} className="shrink-0">
            <a href={`#${c.id}`} aria-current={active === c.id ? "location" : undefined} className="flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] text-ink-muted transition-colors hover:text-ink aria-[current]:bg-ink aria-[current]:text-paper">
              <span className="font-mono text-[10px] opacity-70">{String(i + 1).padStart(2, "0")}</span>
              {c.label}
            </a>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="h-0.5 origin-left bg-[#7c5ce0]" style={{ transform: `scaleX(${read})` }} />
    </nav>
  );
}
