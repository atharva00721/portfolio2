import type { Metadata } from "next";
import Link from "next/link";
import { NOTES } from "@/content/articles";

export const metadata: Metadata = {
  title: "Engineering blog",
  description: "Engineering articles by Atharva Raj on databases, mobile apps, AI and interface design.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  return (
    <div className="grid gap-8 border-b px-6 py-10 md:grid-cols-[9rem_1fr] md:px-10 md:py-16">
      <h1 className="text-[13px] text-ink-muted">Articles</h1>
      <div className="max-w-[34rem]">
        <p className="text-[15px] leading-[1.7] text-ink-soft">
          Small decisions from things I&rsquo;ve built, most with something to try.
        </p>
        <ol className="group/list mt-10">
          {NOTES.map((note) => (
            <li key={note.slug}>
              <Link
                href={`/notes/${note.slug}`}
                className="block border-t py-5 transition-opacity group-hover/list:opacity-40 hover:!opacity-100 focus-visible:!opacity-100"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="text-balance font-serif text-2xl leading-tight">{note.title}</span>
                  <span className="shrink-0 text-[13px] text-ink-muted">{note.topic}</span>
                </span>
                <span className="mt-2 block text-[13px] leading-relaxed text-ink-muted">{note.summary}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
