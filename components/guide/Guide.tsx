import Link from "next/link";
import { ArrowUpRight, ChevronLeft } from "lucide-react";
import type { Note } from "@/types";
import { inline } from "@/components/articles/ArticleBody";
import Code from "@/components/articles/Code";
import CopyLink from "@/components/articles/CopyLink";
import { Formula } from "@/components/articles/Demo";
import { ChannelAsk, Confide } from "@/components/articles/Workspace";
import ChapterBar from "./ChapterBar";
import { Approvals, Architecture, Connectors, Deployment, Identity, Memory, Orchestration, Permissions, Trace } from "./Diagrams";
import { Execution } from "./Runtime";
import "./guide.css";

type Section = Note["sections"][number];

const STAGES = { architecture: Architecture, identity: Identity, memory: Memory, connectors: Connectors, permissions: Permissions, execution: Execution, agents: Orchestration, approvals: Approvals, traces: Trace, deployment: Deployment };

// The picture leads in these chapters and follows the words in the rest, so no two neighbours read alike.
const PICTURE_FIRST = new Set(["architecture", "memory", "execution", "approvals", "deployment"]);

const column = "mx-auto max-w-[36rem]";
const wide = "mx-auto max-w-[70rem]";

function Prose({ body, columns }: { body: string; columns?: boolean }) {
  return (
    <div className={`text-[17px] leading-[1.75] text-ink-soft ${columns ? "gap-12 md:columns-2 [&>p]:mb-4" : "space-y-4"}`}>
      {body.split(/\n{2,}/).map((p) => (
        <p key={p}>{inline(p)}</p>
      ))}
    </div>
  );
}

function Chapter({ section, id, number }: { section: Section; id: string; number?: number }) {
  if (!number) {
    return (
      <section id={id} className={`${column} scroll-mt-20`}>
        <h2 className="mb-4 text-[17px] font-semibold text-ink">{section.title}</h2>
        <Prose body={section.body} />
        {section.visual === "confide" && <Confide />}
        {section.visual === "channel" && <ChannelAsk />}
      </section>
    );
  }
  const Visual = section.stage && STAGES[section.stage];
  const first = section.stage && PICTURE_FIRST.has(section.stage);
  const picture = Visual && (
    <div className={wide}>
      <Visual />
    </div>
  );
  return (
    <section id={id} className="scroll-mt-16 border-t pt-14 md:pt-24">
      <header className={wide}>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">Chapter {String(number).padStart(2, "0")}</p>
        <h2 className="mt-4 max-w-[16ch] text-balance font-serif text-5xl leading-[1] text-ink md:text-7xl">{section.title}</h2>
      </header>
      {first && picture}
      <div className={`${wide} mt-10`}>
        <Prose body={section.body} columns />
        {section.formula && <Formula parts={section.formula} />}
      </div>
      {!first && picture}
      {section.code && (
        <details className={`${column} group mt-6`}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 font-mono text-xs text-ink-muted hover:text-ink [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Show the code: {section.code.label.toLowerCase()}</span>
            <span className="hidden group-open:inline">Hide the code</span>
          </summary>
          <Code {...section.code} />
        </details>
      )}
    </section>
  );
}

export default function Guide({ note }: { note: Note & { words: number; minutes: number } }) {
  const all = note.sections.map((section, i) => ({ section, id: `section-${i}` }));
  const chapters = all.filter((s) => s.section.chapter);
  return (
    <article className="guide border-b bg-paper pb-24 text-ink">
      <div className={`${wide} flex items-center justify-between gap-3 px-6 pt-6`}>
        <Link href="/notes" className="inline-flex items-center gap-1 rounded-full border py-1.5 pl-2.5 pr-3.5 text-[13px] text-ink-soft transition-colors hover:border-ink-muted hover:text-ink">
          <ChevronLeft size={14} aria-hidden="true" /> Back
        </Link>
        <CopyLink />
      </div>
      <header className={`${wide} px-6 pb-16 pt-16 md:pb-24 md:pt-28`}>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
          {note.topic} · Field guide · {note.minutes} min
        </p>
        <h1 className="mt-6 text-balance font-serif text-7xl leading-[0.92] md:text-[9rem]">{note.title}</h1>
        <p className="mt-8 max-w-[34rem] text-xl leading-relaxed text-ink-soft">{note.summary}</p>
      </header>
      <ChapterBar chapters={chapters.map((s) => ({ id: s.id, label: s.section.chapter! }))} />
      <div className="space-y-20 px-4 pt-20 sm:px-6 md:space-y-32">
        {all.map(({ section, id }) => (
          <Chapter key={id} id={id} section={section} number={section.chapter ? chapters.findIndex((c) => c.id === id) + 1 : undefined} />
        ))}
        <aside className={`${column} border-t pt-7`}>
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Further reading</h2>
          <ul className="mt-4 space-y-3">
            {note.references.map((ref) => (
              <li key={ref.url}>
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-ink-soft underline decoration-rule underline-offset-4 hover:decoration-ink">
                  {ref.label}
                  <ArrowUpRight size={15} className="shrink-0" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </article>
  );
}
