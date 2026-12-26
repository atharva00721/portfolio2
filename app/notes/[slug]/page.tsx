import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Container from "@/components/Container";
import { NOTES } from "@/constants";

type Params = { params: Promise<{ slug: string }> };

function findNoteIndex(slug: string) {
  return NOTES.findIndex((note) => note.slug === slug);
}

export function generateStaticParams() {
  return NOTES.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const index = findNoteIndex(slug);
  if (index < 0) return { title: "Note not found" };

  const note = NOTES[index];
  return {
    title: note.title,
    description: note.summary,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: { title: note.title, description: note.summary, type: "article" },
    twitter: { card: "summary", title: note.title, description: note.summary },
  };
}

export default async function NotePage({ params }: Params) {
  const { slug } = await params;
  const index = findNoteIndex(slug);
  if (index < 0) notFound();

  const note = NOTES[index];
  const next = NOTES[(index + 1) % NOTES.length];

  return (
    <article>
      <Container className="pt-12 md:pt-16">
        <Link href="/notes" className="inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink">
          <ArrowLeft size={16} aria-hidden="true" />
          All notes
        </Link>

        <header className="mx-auto mt-14 max-w-[46rem] md:mt-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Note {String(index + 1).padStart(2, "0")} of {String(NOTES.length).padStart(2, "0")}
          </p>
          <h1 className="mt-6 font-serif text-5xl leading-[1.02] tracking-[-0.015em] md:text-7xl">{note.title}</h1>
          <p className="mt-8 text-xl leading-relaxed text-ink-soft md:text-2xl md:leading-relaxed">{note.summary}</p>
        </header>
      </Container>

      <Container className="pb-20 pt-16 md:pb-28 md:pt-20">
        <div className="mx-auto max-w-[46rem] space-y-16 md:space-y-20">
          {note.sections.map((section, i) => (
            <section key={section.title} aria-labelledby={`section-${i}`} className="grid gap-5 md:grid-cols-[3.5rem_minmax(0,1fr)] md:gap-8">
              <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted md:pt-2">{String(i + 1).padStart(2, "0")}</p>
              <div>
                <h2 id={`section-${i}`} className="font-serif text-3xl leading-tight md:text-4xl">
                  {section.title}
                </h2>
                <div className="mt-6 space-y-5 text-[17px] leading-[1.75] text-ink-soft">
                  {section.body
                    .split(/\n{2,}/)
                    .map((paragraph) => paragraph.trim())
                    .filter(Boolean)
                    .map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      </Container>

      <Container className="border-t border-rule py-16 md:py-20">
        <div className="mx-auto max-w-[46rem]">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Next note</p>
          <Link
            href={`/notes/${next.slug}`}
            className="group mt-5 flex items-center justify-between gap-6 font-serif text-3xl leading-tight transition-colors hover:text-vermilion md:text-4xl"
          >
            <span>{next.title}</span>
            <ArrowRight size={28} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Container>
    </article>
  );
}
