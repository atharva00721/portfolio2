import type { Metadata } from "next";
import Link from "next/link";
import NextImage from "next/image";
import { ArrowUpRight } from "lucide-react";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { PROJECTS } from "@/constants";
import type { Project } from "@/types";

export const metadata: Metadata = {
  title: "Projects",
  description: "Client work and side projects, with case studies on the decisions behind them.",
  alternates: { canonical: "/projects" },
};

function ProjectRow({ project }: { project: Project }) {
  const cover = project.imageUrl ?? project.screenshots?.[0]?.url;

  return (
    <li>
      <Link
        href={`/projects/${project.slug}`}
        className="group grid gap-6 py-9 md:grid-cols-[220px_minmax(0,1fr)_auto] md:items-center md:gap-10 md:py-10"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[3px] border border-rule bg-ochre/50">
          {cover && (
            <NextImage
              src={cover}
              alt=""
              fill
              sizes="(min-width: 768px) 220px, 100vw"
              className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          )}
        </div>

        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">{project.category}</p>
          <h2 className="mt-3 font-serif text-4xl leading-tight transition-colors group-hover:text-vermilion md:text-5xl">
            {project.title}
          </h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{project.description}</p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            {project.techStack.slice(0, 5).join(" · ")}
          </p>
        </div>

        <span className="hidden items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors group-hover:text-ink md:inline-flex">
          Case study
          <ArrowUpRight size={16} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </li>
  );
}

function ProjectGroup({ label, projects }: { label: string; projects: Project[] }) {
  if (projects.length === 0) return null;
  return (
    <section aria-label={label} className="pb-16 md:pb-24">
      <p className="border-b border-rule pb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
        {label}
        <span aria-hidden="true"> · </span>
        {String(projects.length).padStart(2, "0")}
      </p>
      <ul className="divide-y divide-rule">
        {projects.map((project) => (
          <ProjectRow key={project.slug} project={project} />
        ))}
      </ul>
    </section>
  );
}

export default function ProjectsPage() {
  const featured = PROJECTS.filter((project) => project.featured);
  const archive = PROJECTS.filter((project) => !project.featured);

  return (
    <>
      <PageHeader eyebrow="Work" title="Projects">
        Client work and side projects. The case studies cover the decisions, the failure cases and what I would
        test next.
      </PageHeader>
      <Container>
        <ProjectGroup label="Featured" projects={featured} />
        <ProjectGroup label="Archive" projects={archive} />
      </Container>
    </>
  );
}
