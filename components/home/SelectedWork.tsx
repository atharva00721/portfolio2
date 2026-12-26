import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/constants";
import type { Project } from "@/types";

export function ProjectEntry({ project, heading: Heading = "h3" }: { project: Project; heading?: "h2" | "h3" }) {
  return (
    <Link href={`/projects/${project.slug}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-muted md:p-8">
      <div className="mb-4 flex items-center justify-between gap-2">
        <Heading className="font-serif text-3xl transition-colors group-hover:text-highlight">{project.title}</Heading>
        <ArrowUpRight aria-hidden size={19} className="text-ink-muted transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100" />
      </div>
      <p className="mb-6 grow text-sm leading-relaxed text-ink-muted">{project.description}</p>
      <ul className="flex flex-wrap gap-2 text-[11px] uppercase tracking-wide">
        {project.techStack.slice(0, 3).map(tech => (
          <li key={tech} className="border bg-paper px-2 py-1 dark:bg-neutral-900">{tech}</li>
        ))}
        {project.techStack.length > 3 && <li className="border bg-paper px-2 py-1 dark:bg-neutral-900">+{project.techStack.length - 3}</li>}
      </ul>
    </Link>
  );
}

export default function SelectedWork() {
  return (
    <section id="work" className="divide-y border-b">
      <h2 className="px-6 py-5 font-serif text-2xl italic md:px-8">Featured work</h2>
      {PROJECTS.filter(p => p.featured).slice(0, 2).map(p => <div key={p.slug}><ProjectEntry project={p} /></div>)}
      <Link href="/projects" className="group flex items-center justify-between p-6 transition-colors hover:bg-muted md:p-8">
        <div>
          <p className="mb-1 font-serif text-xl italic">View all projects</p>
          <p className="text-sm text-ink-muted">Explore the full archive</p>
        </div>
        <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
      </Link>
    </section>
  );
}
