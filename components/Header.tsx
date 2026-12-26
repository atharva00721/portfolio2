"use client";

import Link from "next/link";
import NextImage from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Container from "@/components/Container";
import ThemeToggle from "@/components/ThemeToggle";

const NAV = [
  { href: "/projects", label: "Work" },
  { href: "/experience", label: "Experience" },
  { href: "/notes", label: "Notes" },
] as const;

export default function SiteHeader() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || (pathname.startsWith(`${href}/`) && href !== "/");

  return (
    <header className="border-b border-rule">
      <Container className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4 md:h-20 md:flex-nowrap md:py-0">
        <Link
          href="/"
          aria-label="Atharva Raj, home"
          className="shrink-0 rounded-sm"
        >
          <NextImage
            src="/signature.png"
            alt=""
            width={495}
            height={129}
            priority
            className="h-8 w-auto dark:invert sm:h-9"
          />
        </Link>

        <div className="flex w-full items-center justify-between gap-2 md:w-auto md:justify-end md:gap-6">
          <nav aria-label="Primary" className="flex w-full items-center justify-between text-[13px] sm:text-sm md:w-auto md:gap-8">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`underline-offset-[6px] transition-colors hover:text-ink hover:underline hover:decoration-rule ${
                    active ? "text-ink underline decoration-vermilion decoration-2" : "text-ink-soft"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap text-ink-soft transition-colors hover:text-ink"
            >
              Résumé
              <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr-only">(PDF, opens in a new tab)</span>
            </a>
          </nav>
          <div className="absolute right-5 top-4 sm:right-8 md:static"><ThemeToggle /></div>
        </div>
      </Container>
    </header>
  );
}
