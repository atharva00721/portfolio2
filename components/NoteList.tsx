import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NOTES } from "@/content/articles";

export default function NoteList({ limit }: { limit?: number }) {
  const items = limit ? NOTES.slice(0, limit) : NOTES;

  return (
    <ol className="divide-y divide-rule border-y border-rule">
      {items.map((note, index) => (
        <li key={note.slug}>
          <Link
            href={`/notes/${note.slug}`}
            className="group grid gap-3 py-8 transition-colors md:grid-cols-[4rem_minmax(0,1fr)_auto] md:items-baseline md:gap-8 md:py-10"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              <span className="mb-3 block font-mono text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                {note.topic} · {note.minutes} min read
              </span>
              <span className="block font-serif text-3xl leading-tight transition-colors group-hover:text-vermilion md:text-4xl">
                {note.title}
              </span>
              <span className="mt-3 block max-w-2xl text-[15px] leading-relaxed text-ink-soft">
                {note.summary}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors group-hover:text-ink">
              Read
              <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
