"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { PAGES } from "@/constants";
import ThemeToggle from "./ThemeToggle";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", timeStyle: "medium" });
const calendar = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", dateStyle: "long" });

function Dateline() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <div className="flex items-center justify-between gap-1 whitespace-nowrap border-r py-4 pl-6 pr-3 tabular-nums md:pl-8 md:pr-6 lg:px-4 lg:py-6">
        <span>Bangalore<span className="hidden sm:inline">, IN</span></span>
        <span>{now ? clock.format(now) : "––:––:––"}</span>
      </div>
      <div className="flex items-center justify-end whitespace-nowrap py-4 pr-6 md:pr-8 lg:py-6">{now && calendar.format(now)}</div>
    </>
  );
}

function Pages() {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function outside(e: Event) {
      if (menu.current && !menu.current.contains(e.target as Node)) menu.current.open = false;
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);

  return (
    <details ref={menu} className="group relative" onKeyDown={e => {
      if (e.key === "Escape") {
        e.currentTarget.open = false;
        e.currentTarget.querySelector("summary")?.focus();
      }
    }}>
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 pl-6 pr-4 hover:bg-muted md:pl-8 lg:py-6 [&::-webkit-details-marker]:hidden">
        Pages <ChevronDown size={13} className="transition-transform group-open:rotate-180" />
      </summary>
      <nav aria-label="Pages" className="absolute -left-px top-full z-20 w-[calc(100%+2px)] divide-y border bg-paper">
        {PAGES.map(([href,label]) => <Link key={href} href={href} target={href.endsWith(".pdf") ? "_blank" : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}
          className="block px-6 py-4 hover:bg-muted hover:text-ink md:px-8">{label}</Link>)}
      </nav>
    </details>
  );
}

export default function SiteHeader() {
  const home = usePathname() === "/";
  return (
    <header className="grid grid-cols-2 border-b font-mono text-[11px] uppercase tracking-wide text-ink-muted sm:text-xs sm:tracking-widest lg:grid-cols-4">
      <div className="border-b border-r lg:border-b-0">
        {home ? <Pages /> : (
          <Link href="/" className="block py-4 pl-6 pr-4 font-bold text-ink hover:bg-muted md:pl-8 lg:py-6">
            Atharva Raj
          </Link>
        )}
      </div>
      <ThemeToggle />
      <Dateline />
    </header>
  );
}
