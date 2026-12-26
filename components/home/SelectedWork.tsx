import Link from "next/link";
import NextImage from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Container from "@/components/Container";
import type { Project } from "@/types";

/** Phone screenshots for the Yaan composition; percentages are relative to the ochre pane. */
const PHONE_SHOTS = [
  {
    src: "/yaan/driver-ride.webp",
    alt: "Driver app, ride details",
    position: "left-[5%] top-[13%] w-[30%] -rotate-[6deg] z-10",
  },
  {
    src: "/yaan/site-phone.webp",
    alt: "Yaan marketing site on a phone",
    position: "left-[35%] top-[4%] w-[30%] rotate-[1.5deg] z-20",
  },
  {
    src: "/yaan/rider-home.webp",
    alt: "Rider app, home screen",
    position: "left-[65%] top-[14%] w-[30%] rotate-[5deg] z-30",
  },
] as const;

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function FlagshipCard({ project }: { project: Project }) {
  return (
    <article
      aria-labelledby={`${project.slug}-title`}
      className="grid overflow-hidden rounded-[4px] border border-rule md:min-h-[450px] md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]"
    >
      <div className="order-last flex flex-col justify-between gap-8 p-6 sm:p-9 md:order-none lg:p-11">
        <div>
          <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-vermilion" />
            Live client work
          </p>

          <h3
            id={`${project.slug}-title`}
            className="mt-5 font-serif text-6xl leading-[0.92] tracking-[-0.02em] md:text-7xl"
          >
            {project.title}
          </h3>

          <p className="mt-5 text-[16px] leading-relaxed text-ink-soft">{project.description}</p>

          <p className="mt-5 border-l border-rule pl-4 text-[15px] leading-relaxed text-ink-soft">
            PostgreSQL prevents double bookings. The driver app queues trip updates offline.
          </p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {project.techStack.slice(0, 4).map((tech) => (
              <li key={tech} className="rounded-full border border-rule px-3 py-1 font-mono text-[11px] text-ink-soft">
                {tech}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link
            href={`/projects/${project.slug}`}
            className="group inline-flex items-center gap-2 text-sm font-medium underline decoration-rule underline-offset-[6px] transition-colors hover:decoration-ink"
          >
            Read case study
            <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink"
            >
              Visit {hostname(project.demoUrl)}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div className="relative grid aspect-[5/4] place-items-center overflow-hidden bg-ochre md:aspect-auto" aria-hidden="true">
        <div className="absolute flex aspect-[5/4] w-full max-w-[540px]">
        {PHONE_SHOTS.map((shot) => (
          <NextImage
            key={shot.src}
            src={shot.src}
            alt=""
            width={640}
            height={1392}
            sizes="(min-width: 768px) 210px, 30vw"
            className={`absolute h-auto rounded-[12%/5.5%] shadow-[0_28px_56px_-26px_rgba(70,45,10,0.55)] ring-1 ring-black/5 ${shot.position}`}
          />
        ))}
        </div>
      </div>
    </article>
  );
}

function PreviewCard({ project }: { project: Project }) {
  const cover = project.imageUrl ?? project.screenshots?.[0]?.url;

  return (
    <li className="flex">
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`${project.title}: read the case study`}
        className="group flex w-full flex-col"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] border border-rule bg-ochre/50">
          {cover && (
            <NextImage
              src={cover}
              alt=""
              fill
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          )}
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <h3 className="font-serif text-3xl leading-tight transition-colors group-hover:text-vermilion">{project.title}</h3>
          <ArrowUpRight
            size={18}
            aria-hidden="true"
            className="shrink-0 translate-y-1 text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
          />
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{project.description}</p>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
          {project.category}
          <span aria-hidden="true"> · </span>
          {project.techStack.slice(0, 3).join(" · ")}
        </p>
      </Link>
    </li>
  );
}

export default function SelectedWork({ flagship, previews }: { flagship: Project; previews: Project[] }) {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-6 border-t border-rule pb-16 pt-10 md:pb-16 md:pt-10">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="work-title" className="font-serif text-4xl leading-none sm:text-5xl tracking-[-0.015em] md:text-6xl">
            Selected work
          </h2>
          <Link
            href="/projects"
            className="group inline-flex items-center gap-1.5 pb-1 text-sm font-medium underline decoration-rule underline-offset-[6px] transition-colors hover:decoration-ink"
          >
            All projects
            <ArrowUpRight size={16} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-7 md:mt-8">
          <FlagshipCard project={flagship} />
        </div>

        {previews.length > 0 && (
          <ul className="mt-16 grid gap-x-10 gap-y-14 md:mt-20 md:grid-cols-3 md:gap-y-0">
            {previews.map((project) => (
              <PreviewCard key={project.slug} project={project} />
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
