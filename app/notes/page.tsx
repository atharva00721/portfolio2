import type { Metadata } from "next";
import Link from "next/link";
import NoteArt from "@/components/NoteArt";
import { NOTES } from "@/content/articles";

export const metadata: Metadata = {
  title: "Engineering blog",
  description: "Engineering articles by Atharva Raj on databases, mobile apps, AI and interface design.",
  alternates: { canonical: "/notes" },
};

const tag = "absolute font-mono text-[11px] font-normal tracking-normal text-ink-muted";

export default function NotesPage() {
  return (
    <div className="border-b px-5 py-12 md:px-10 md:py-20">
      <header className="mx-auto max-w-[40rem]">
        <h1 className="text-[2.6rem] font-medium leading-[1.05] tracking-[-0.035em] md:text-6xl">
          <span className="relative inline-block">
            Notes on
            <span aria-hidden="true" className="absolute inset-x-0 top-[27%] h-px bg-sky-400" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-[16%] h-px bg-sky-400" />
          </span>{" "}
          the
          <br />
          <span className="relative mt-2 inline-block">
            <em className="font-serif font-normal">small</em>
            <span aria-hidden="true" className="absolute -inset-x-1.5 inset-y-0 border border-sky-400 bg-sky-400/5" />
            <span aria-hidden="true" className={`${tag} top-0 left-full ml-4 hidden whitespace-nowrap sm:block`}>annotations: on</span>
          </span>{" "}
          details
        </h1>
        <p className="mt-7 max-w-[30rem] text-[15px] leading-[1.7] text-ink-soft">
          A slider that keeps your value. A save button that tells the truth. These are decisions from
          things I&rsquo;ve built, most with something to try.
        </p>
      </header>

      <ol className="mx-auto mt-14 grid max-w-[46rem] gap-x-5 gap-y-10 sm:grid-cols-2">
        {NOTES.map((note, i) => (
          <li key={note.slug} className={i === 0 ? "sm:col-span-2" : ""}>
            <Link href={`/notes/${note.slug}`} className="group block">
              <div className="relative overflow-hidden rounded-2xl border bg-muted/40 p-1.5 transition-colors group-hover:border-ink-muted group-focus-visible:border-sky-400">
                <div className={`overflow-hidden rounded-xl bg-paper ${i === 0 ? "px-6 sm:px-24" : ""}`}>
                  <NoteArt slug={note.slug} />
                </div>
                {i === 0 && (
                  <span className="absolute left-4 top-4 rounded-full border border-sky-400/40 bg-sky-400/10 px-2.5 py-1 text-[11px] text-sky-500">New</span>
                )}
              </div>
              <h2 className="mt-4 text-pretty text-[17px] font-medium leading-snug tracking-[-0.01em]">{note.title}</h2>
              <p className="mt-1 text-[13px] text-ink-muted">{note.topic} · {note.minutes} min</p>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
