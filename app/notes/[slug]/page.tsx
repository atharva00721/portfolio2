import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronLeft } from "lucide-react";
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
      <div className="sticky top-0 z-30 border-b bg-paper/85 p-4 backdrop-blur-sm">
        <Link href="/notes" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-colors hover:text-purple-500">
          <ChevronLeft size={14} aria-hidden="true" /> Back to Articles
        </Link>
      </div>

      <header className="border-b p-6 md:p-12">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">{note.topic} · {note.minutes} min read</p>
        <h1 className="mt-4 text-balance font-serif text-4xl leading-tight md:text-6xl">{note.title}</h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-ink-muted">{note.summary}</p>
        {project && (
          <Link href={`/projects/${project.slug}`} className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-colors hover:text-purple-500">
            {project.title} project <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </header>

      <div className="border-b px-6 py-10 md:px-12 md:py-14">
        <ArticleBody note={note} />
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
