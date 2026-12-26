import type { Metadata } from "next";
import { ProjectEntry } from "@/components/home/SelectedWork";
import PageHeader from "@/components/PageHeader";
import { PROJECTS } from "@/constants";

export const metadata: Metadata = {
  title: "Projects",
  description: "Client work and side projects, with case studies on the decisions behind them.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title={<>Selected<br />Works</>}>Client work and side projects, with the decisions behind them.</PageHeader>
      <div className="grid grid-cols-1 gap-px bg-rule md:grid-cols-2">
        {PROJECTS.map(project => (
          <div key={project.slug} className="min-w-0 bg-paper last:odd:md:col-span-2">
            <ProjectEntry project={project} heading="h2" />
          </div>
        ))}
      </div>
    </>
  );
}
