import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
import NoteArt from "@/components/NoteArt";
import ArticleBody from "@/components/articles/ArticleBody";
import ArticleNav from "@/components/articles/ArticleNav";
import CopyLink from "@/components/articles/CopyLink";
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
  const items = [
    { id: "top", title: note.title },
    ...note.sections.map((section, i) => ({ id: `section-${i}`, title: section.title })),
  ];

  return (
    <>
      <article className="border-b px-4 pb-14 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/notes"
            className="inline-flex items-center gap-1 rounded-full border py-1.5 pl-2.5 pr-3.5 text-[13px] text-ink-soft transition-colors hover:border-ink-muted hover:text-ink"
          >
            <ChevronLeft size={14} aria-hidden="true" /> Back
          </Link>
          <CopyLink />
        </div>

        {/* This article opens on a working button, so a drawing of one would get in the way. */}
        {note.slug !== "press-once" && (
          <div className="mt-4 overflow-hidden rounded-2xl border p-1.5">
            <div className="group overflow-hidden rounded-xl">
              <NoteArt slug={note.slug} wide />
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[11rem_minmax(0,1fr)]">
          <ArticleNav items={items} words={note.words} minutes={note.minutes} />
          <div className="min-w-0 max-w-[36rem]">
            <header id="top" className="mb-12 scroll-mt-8">
              <p className="flex flex-wrap items-center gap-x-3 text-sm text-ink-muted">
                <span>{note.topic}</span>
                {project && (
                  <>
                    <span aria-hidden="true" className="h-3 border-l" />
                    <Link href={`/projects/${project.slug}`} className="underline decoration-rule underline-offset-4 hover:text-ink">
                      {project.title}
                    </Link>
                  </>
                )}
              </p>
              <h1 className="mt-4 text-balance text-2xl font-semibold leading-snug tracking-tight">{note.title}</h1>
              <p className="mt-4 text-base leading-[1.75] text-ink-soft">{note.summary}</p>
            </header>
            <ArticleBody note={note} />
          </div>
        </div>
      </article>

      <Link href={`/notes/${next.slug}`} className="group flex items-center justify-between gap-6 p-6 transition-colors hover:bg-muted md:p-8">
        <span>
          <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">Next article</span>
          <span className="mt-2 block text-lg font-medium leading-snug">{next.title}</span>
        </span>
        <ArrowRight size={20} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
      </Link>
    </>
  );
}
