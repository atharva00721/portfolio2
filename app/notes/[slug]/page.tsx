import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
import NoteArt from "@/components/NoteArt";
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
      <div className="grid gap-8 border-b px-6 py-10 md:grid-cols-[9rem_1fr] md:px-10 md:py-16">
        <nav aria-label="Contents" className="text-[13px] text-ink-muted md:sticky md:top-8 md:self-start">
          <Link href="/notes" className="inline-flex items-center gap-1 transition-colors hover:text-ink">
            <ChevronLeft size={14} aria-hidden="true" /> Articles
          </Link>
          <ol className="mt-8 hidden space-y-2 md:block">
            {note.sections.map((section, i) => (
              <li key={section.title}>
                <a href={`#section-${i}`} className="transition-colors hover:text-ink">{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0">
          <header className="mb-8 max-w-[34rem]">
            <h1 className="text-balance font-serif text-3xl leading-tight">{note.title}</h1>
            <p className="mt-2 text-[13px] text-ink-muted">
              {note.topic} · {note.minutes} min read
              {project && (
                <>
                  {" · "}
                  <Link href={`/projects/${project.slug}`} className="underline underline-offset-4 hover:text-ink">{project.title}</Link>
                </>
              )}
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border p-1.5">
              <div className="group overflow-hidden rounded-xl">
                <NoteArt slug={note.slug} />
              </div>
            </div>
            <p className="mt-6 text-[15px] leading-[1.7] text-ink-soft">{note.summary}</p>
          </header>
          <ArticleBody note={note} />
        </div>
      </div>

      <Link href={`/notes/${next.slug}`} className="group flex items-center justify-between gap-6 p-6 transition-colors hover:bg-muted md:p-8">
        <span>
          <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-muted">Next article</span>
          <span className="mt-2 block font-serif text-2xl leading-tight">{next.title}</span>
        </span>
        <ArrowRight size={20} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
      </Link>
    </article>
  );
}
