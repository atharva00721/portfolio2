import type { Metadata } from "next";
import Link from "next/link";
import NoteArt from "@/components/NoteArt";
import { NOTES } from "@/content/articles";

export const metadata: Metadata = {
  title: "Engineering blog",
  description: "Engineering articles by Atharva Raj on databases, mobile apps, AI and interface design.",
  alternates: { canonical: "/notes" },
};

const frame =
  "rounded-2xl border p-1.5 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ink-muted focus-visible:border-sky-400 motion-reduce:transform-none";

function Guide({ className, name }: { className: string; name: string }) {
  return (
    <span aria-hidden="true" className={`absolute left-0 h-px w-[calc(100%+1.5rem)] bg-sky-400/60 ${className}`}>
      <span className="absolute -top-[7px] left-full hidden whitespace-nowrap pl-2 font-mono text-[11px] font-normal leading-[14px] tracking-normal text-ink-muted sm:block">
        {name}
      </span>
    </span>
  );
}

export default function NotesPage() {
  const [first, ...rest] = NOTES;
  return (
    <div className="px-6 py-12 md:px-8 md:py-20">
      <div>
        <header>
          <h1 className="text-[2.6rem] font-medium leading-[1.08] tracking-[-0.035em] md:text-6xl">
            <span className="relative block w-fit">
              Notes on the
              <Guide className="top-[27%]" name="x-height" />
              <Guide className="bottom-[19%]" name="baseline" />
            </span>
            <span className="relative mt-2 inline-block px-1.5">
              <em className="font-serif font-normal">small</em>
              <span aria-hidden="true" className="absolute inset-0 border border-sky-400 bg-sky-400/10" />
              {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((at) => (
                <span key={at} aria-hidden="true" className={`absolute ${at} size-[7px] border border-sky-400 bg-paper`} />
              ))}
            </span>{" "}
            details
          </h1>
          <p className="mt-7 max-w-[30rem] text-pretty text-[15px] leading-[1.7] text-ink-soft">
            A button that needs five seconds. A cab that isn&rsquo;t where the map says it is. Mostly
            decisions from things I&rsquo;ve built, nearly all with something to try.
          </p>
        </header>

        <Link href={`/notes/${first.slug}`} className={`group mt-14 grid items-center sm:grid-cols-[1fr_1.3fr] ${frame}`}>
          <div className="order-2 p-4 sm:order-1 sm:p-6">
            <span className="rounded-full border border-sky-400/40 bg-sky-400/10 px-2.5 py-1 text-[11px] text-sky-500">New</span>
            <h2 className="mt-5 text-balance text-2xl font-medium leading-tight tracking-[-0.02em]">{first.title}</h2>
            <p className="mt-3 text-pretty text-[13px] leading-relaxed text-ink-muted">{first.summary}</p>
            <p className="mt-4 text-[13px] text-ink-muted">{first.topic} · {first.minutes} min</p>
          </div>
          <div className="order-1 overflow-hidden rounded-xl sm:order-2">
            <NoteArt slug={first.slug} />
          </div>
        </Link>

        {/* An odd one out at the end takes the whole row, rather than leaving a hole beside it. */}
        <ol className="mt-5 grid gap-5 sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)>a]:grid sm:[&>li:last-child:nth-child(odd)>a]:grid-cols-2 sm:[&>li:last-child:nth-child(odd)>a]:items-center sm:[&>li:last-child:nth-child(odd)>a]:gap-3">
          {rest.map((note) => (
            <li key={note.slug} className="sm:last:odd:col-span-2">
              <Link href={`/notes/${note.slug}`} className={`group flex h-full flex-col ${frame}`}>
                <div className="overflow-hidden rounded-xl">
                  <NoteArt slug={note.slug} />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 px-3 pb-2.5 pt-4">
                  <h2 className="text-pretty text-[16px] font-medium leading-snug tracking-[-0.01em]">{note.title}</h2>
                  <p className="text-[13px] text-ink-muted">{note.topic} · {note.minutes} min</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
