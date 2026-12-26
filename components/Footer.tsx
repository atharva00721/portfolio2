import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Container from "@/components/Container";
import CopyEmailButton from "@/components/CopyEmailButton";
import { EMAIL, SOCIALS } from "@/constants";

export default function SiteFooter() {
  const year = new Date().getFullYear();
  const links = SOCIALS.filter((social) => social.name !== "Email");

  return (
    <footer id="contact" className="border-t border-rule">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.25fr_1fr] md:gap-16 md:py-24">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Contact</p>
          <p className="mt-5 font-serif text-4xl leading-[1.05] md:text-5xl">
            Have a product that <em>needs building?</em>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
            <a
              href={`mailto:${EMAIL}`}
              className="font-serif text-2xl underline decoration-rule underline-offset-[6px] transition-colors hover:decoration-ink md:text-3xl"
            >
              {EMAIL}
            </a>
            <CopyEmailButton email={EMAIL} />
          </div>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Elsewhere</p>
          <ul className="mt-5 divide-y divide-rule border-y border-rule">
            {links.map((social) => (
              <li key={social.name}>
                <a
                  href={social.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 py-4 text-[15px] text-ink-soft transition-colors hover:text-ink"
                >
                  <span className="text-ink">{social.name}</span>
                  <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-ink-muted">
                    <span className="truncate">{social.label}</span>
                    <ArrowUpRight size={14} aria-hidden="true" className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-rule">
        <Container className="flex flex-wrap items-center justify-between gap-4 py-6 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          <span>© {year} Atharva Raj</span>
          <span className="flex items-center gap-6">
            <span>Bangalore, India</span>
            <Link href="/projects" className="transition-colors hover:text-ink">Work</Link>
            <Link href="/notes" className="transition-colors hover:text-ink">Notes</Link>
          </span>
        </Container>
      </div>
    </footer>
  );
}
