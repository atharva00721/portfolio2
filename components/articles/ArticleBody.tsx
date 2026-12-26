import type { Note } from "@/types";
import ProjectGallery from "@/components/views/ProjectGallery";
import { Jobs, Retrieval, Retry, Schedule, Terminal, Viewport } from "./Experiments";
import StreamRetry from "./StreamRetry";
import { ArrowUpRight } from "lucide-react";

function GalleryExample() {
  return (
    <div className="my-8">
      <ProjectGallery
        gallery={[
          {
            title: "01 / A trip across three screens",
            note: "Demo data from the rider app, admin website and driver app.",
            layout: "phone",
            images: [
              { url: "/yaan/rider-trips.webp", alt: "Rider trips" },
              { url: "/yaan/admin-phone-bookings.webp", alt: "Dispatch queue" },
              { url: "/yaan/driver-trips.webp", alt: "Driver schedule" },
              { url: "/yaan/driver-ride.webp", alt: "Ride details" },
              { url: "/yaan/driver-home.webp", alt: "Driver home" },
            ],
          },
        ]}
      />
    </div>
  );
}

const diagrams = {
  stream: StreamRetry,
  schedule: Schedule,
  retrieval: Retrieval,
  terminal: Terminal,
  jobs: Jobs,
  retry: Retry,
  viewport: Viewport,
  gallery: GalleryExample,
};

export default function ArticleBody({ note }: { note: Note }) {
  return (
    <div className="max-w-[34rem] space-y-10">
      {note.sections.map((section, i) => {
        const Diagram = section.visual && diagrams[section.visual];
        return (
          <section key={section.title} aria-labelledby={`section-${i}`} className="scroll-mt-8">
            <h2 id={`section-${i}`} className="mb-3 scroll-mt-8 text-[15px] text-ink-muted">
              {section.title}
            </h2>
            <div className="space-y-3 text-[15px] leading-[1.7] text-ink-soft">
              {section.body.split(/\n{2,}/).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {Diagram && <Diagram />}
            {section.code && (
              <figure className="mt-7 overflow-hidden rounded-sm border bg-neutral-950 text-neutral-100">
                <figcaption className="border-b border-white/15 px-5 py-3 font-mono text-xs text-neutral-400">
                  {section.code.label}
                </figcaption>
                <pre
                  tabIndex={0}
                  aria-label={section.code.label}
                  className="overflow-x-auto p-5 font-mono text-[13px] leading-6"
                >
                  <code>{section.code.source}</code>
                </pre>
              </figure>
            )}
          </section>
        );
      })}
      <aside className="border-t border-rule pt-7">
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Further reading</h2>
        <ul className="mt-4 space-y-3">
          {note.references.map((ref) => (
            <li key={ref.url}>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-ink-soft underline decoration-rule underline-offset-4 hover:decoration-ink"
              >
                {ref.label}
                <ArrowUpRight size={15} className="shrink-0" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
