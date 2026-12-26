"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

type Item = { id: string; title: string };

export default function ArticleNav({ items, words, minutes }: { items: Item[]; words: number; minutes: number }) {
  const [active, setActive] = useState(items[0].id);
  const [read, setRead] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const article = document.querySelector("article");
      if (!article) return;
      const { top, height } = article.getBoundingClientRect();
      const distance = height - window.innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 1;
      setRead(Math.round(progress * 100));

      // The last heading above the reading line. At the very end, the last one.
      let current = items[0].id;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.3) current = id;
      }
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? items[items.length - 1].id : current);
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
  }, [items]);

  const list = (
    <ol>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            className="block border-l-2 border-rule py-1.5 pl-3 pr-2 leading-snug transition-colors hover:text-ink aria-[current]:border-ink aria-[current]:bg-muted aria-[current]:text-ink"
          >
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  );
  const stats = (
    <ul className="space-y-1.5 font-mono text-[11px] tabular-nums">
      <li className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-3 rounded-full"
          style={{ background: `conic-gradient(#38bdf8 ${read}%, var(--rule) 0)` }}
        />
        {read}% read
      </li>
      <li className="pl-5">{words.toLocaleString("en-US")} words</li>
      <li className="pl-5">{minutes} min read</li>
    </ul>
  );

  return (
    <div className="text-[13px] text-ink-muted md:sticky md:top-8 md:col-start-1 md:row-span-2 md:row-start-1 md:self-start">
      <nav aria-label="Table of contents" className="hidden md:block">
        <p className="mb-3">Contents</p>
        {list}
        <div className="mt-6 border-t pt-4">{stats}</div>
      </nav>
      <details
        className="group rounded-xl border md:hidden"
        onClick={(e) => {
          // Close before the jump, so the target is measured without the list.
          if ((e.target as HTMLElement).closest("a")) e.currentTarget.open = false;
        }}
      >
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 [&::-webkit-details-marker]:hidden">
          <span>Contents · {minutes} min · {words.toLocaleString("en-US")} words</span>
          <ChevronDown size={15} aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>
        <nav aria-label="Table of contents" className="border-t p-3">
          {list}
        </nav>
      </details>
    </div>
  );
}
