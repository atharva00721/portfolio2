import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NOTES } from "@/content/articles";

export default function NoteList({ limit }: { limit?: number }) {
  return (
    <ol className="divide-y">
      {NOTES.slice(0, limit).map(note => (
        <li key={note.slug}>
          <Link href={`/notes/${note.slug}`} className="group block p-6 transition-colors hover:bg-muted md:p-8">
            <div className="mb-3 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
              <span>{note.topic}</span><span>{note.minutes} min read</span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <h3 className={`font-serif leading-tight group-hover:text-purple-500 ${limit ? "text-2xl" : "text-3xl"}`}>{note.title}</h3>
              <ArrowUpRight size={17} className="mt-1.5 shrink-0 text-ink-muted" />
            </div>
            {!limit && <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-muted">{note.summary}</p>}
          </Link>
        </li>
      ))}
    </ol>
  );
}
