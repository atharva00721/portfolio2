import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Container from "@/components/Container";
import ArticleBody from "@/components/articles/ArticleBody";
import { PROJECTS } from "@/constants";
import { NOTES } from "@/content/articles";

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
  const project = PROJECTS.find((p) => p.slug === note.project);
  return {
    title: note.title,
    authors: [{ name: "Atharva Raj" }],
    description: note.summary,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: {
      title: note.title,
      description: note.summary,
      type: "article",
      images: project?.imageUrl ? [project.imageUrl] : [],
    },
    twitter: { card: "summary_large_image", title: note.title, description: note.summary },
  };
}

export default async function NotePage({ params }: Params) {
  const { slug } = await params;
  const index = findNoteIndex(slug);
  if (index < 0) notFound();

  const note = NOTES[index];
  const project = PROJECTS.find((p) => p.slug === note.project);
  const next = NOTES[(index + 1) % NOTES.length];

  return (
    <article>
      <Container className="pt-12 md:pt-16">
        <Link
          href="/notes"
          className="inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          All articles
        </Link>

        <header className="mx-auto mt-10 max-w-[48rem] border-b border-rule pb-9 md:mt-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            {note.topic} · {note.minutes} min read
          </p>
          <h1 className="mt-5 text-balance font-serif text-5xl leading-[1.02] tracking-[-0.015em] md:text-7xl">
            {note.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-ink-soft md:text-xl">{note.summary}</p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 text-sm">
            <Link href="/" className="font-medium hover:underline">
              By Atharva Raj
            </Link>
            {project && (
              <Link
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-1 underline decoration-rule underline-offset-4 hover:decoration-ink"
              >
                {project.title} case study <ArrowRight size={15} aria-hidden />
              </Link>
            )}
          </div>
        </header>
      </Container>

      <Container className="pb-16 pt-10 md:pt-14">
        <ArticleBody note={note} />
      </Container>

      <Container className="border-t border-rule py-16 md:py-20">
        <div className="mx-auto max-w-[46rem]">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Next article</p>
          <Link
            href={`/notes/${next.slug}`}
            className="group mt-5 flex items-center justify-between gap-6 font-serif text-3xl leading-tight transition-colors hover:text-vermilion md:text-4xl"
          >
            <span>{next.title}</span>
            <ArrowRight
              size={28}
              aria-hidden="true"
              className="shrink-0 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </Container>
    </article>
  );
}
