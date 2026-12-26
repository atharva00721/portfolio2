import type { Metadata } from "next";
import Link from "next/link";
import NextImage from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, Github, Monitor } from "lucide-react";
import YaanRiderCount from "@/components/YaanRiderCount";
import ProjectVideo from "@/components/ProjectVideo";
import ProjectGallery from "@/components/views/ProjectGallery";
import { PROJECTS } from "@/constants";
import { NOTES } from "@/content/articles";
import type { Project } from "@/types";

type Params = { params: Promise<{ slug: string }> };

function findProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return { title: "Project not found" };

  const title = project.title;
  const description = project.description;
  const images = project.imageUrl ? [{ url: project.imageUrl, alt: `${project.title} preview` }] : undefined;

  return {
    title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title, description, type: "article", images },
    twitter: { card: "summary_large_image", title, description, images: images?.map((image) => image.url) },
  };
}

function Block({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-b p-6 last:border-b-0 md:p-8">
      <h2 id={id} className="mb-6 font-serif text-2xl italic">{title}</h2>
      {children}
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink-muted">
          <span aria-hidden="true" className="text-purple-500">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="space-y-4">
      {items.map((item, i) => {
        const [lead, rest] = splitLead(item);
        return (
          <li key={item} className="flex gap-4 text-sm leading-relaxed text-ink-muted">
            <span className="mt-0.5 shrink-0 font-mono text-xs opacity-70">{String(i + 1).padStart(2, "0")}</span>
            <p>
              {lead && <strong className="block font-bold text-ink">{lead}</strong>}
              {rest}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function DashedList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="border-b border-dashed pb-2 text-sm leading-relaxed text-ink-muted last:border-0">{item}</li>
      ))}
    </ul>
  );
}

/** Splits "Lead: rest" challenge copy so the lead can be set apart. */
function splitLead(text: string): [string | null, string] {
  const index = text.indexOf(": ");
  if (index > 0 && index < 56 && !text.slice(0, index).includes(".")) {
    return [text.slice(0, index), text.slice(index + 2)];
  }
  return [null, text];
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();

  const dev = project.metrics?.development;
  const perf = project.metrics?.performance;
  const metricRows: [string, string][] = [];
  if (dev?.timeToComplete) metricRows.push(["Timeline", dev.timeToComplete]);
  if (dev?.commitCount) metricRows.push(["Commits", String(dev.commitCount)]);
  if (dev?.testsWritten) metricRows.push(["Tests written", String(dev.testsWritten)]);
  if (dev?.testCoverage) metricRows.push(["Test coverage", dev.testCoverage]);
  if (perf?.loadTime) metricRows.push(["Load time", perf.loadTime]);
  if (perf?.apiResponse) metricRows.push(["API response", perf.apiResponse]);
  if (perf?.lighthouse) {
    metricRows.push(["Lighthouse performance", String(perf.lighthouse.performance)]);
    metricRows.push(["Lighthouse accessibility", String(perf.lighthouse.accessibility)]);
    metricRows.push(["Lighthouse SEO", String(perf.lighthouse.seo)]);
    metricRows.push(["Lighthouse best practices", String(perf.lighthouse.bestPractices)]);
  }
  const hasMetrics = metricRows.length > 0 || project.slug === "yaan";

  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length];
  const relatedNotes = NOTES.filter((note) => note.project === project.slug);
  const galleryGroups = [
    ...(project.gallery ?? []),
    ...(project.screenshots?.length
      ? [{ title: "Screenshots", layout: "wide" as const, cropped: true, images: project.screenshots }]
      : []),
  ];

  const tag = "border px-2 py-1 font-mono text-[11px] uppercase tracking-wider";
  const action = "flex items-center gap-2 px-6 py-3 text-sm font-bold uppercase tracking-wider transition-colors";

  return (
    <article>
      <div className="sticky top-0 z-30 border-b bg-paper/85 px-6 py-2 backdrop-blur-sm md:px-8">
        <Link href="/projects" className="-ml-1 inline-flex items-center gap-2 py-2 text-xs font-bold uppercase tracking-widest transition-colors hover:text-highlight">
          <ChevronLeft size={14} aria-hidden="true" /> Back to Projects
        </Link>
      </div>

      <header className="flex flex-col justify-between gap-6 border-b px-6 py-8 md:flex-row md:items-center md:px-8 md:py-12">
        <div className="min-w-0">
          <h1 className="font-serif text-4xl md:text-6xl">{project.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {project.category && <span className={tag}>{project.category}</span>}
            {project.featured && (
              <span className={`${tag} border-purple-500/20 bg-purple-500/10 text-highlight`}>Featured</span>
            )}
          </div>
        </div>
        {(project.demoUrl || project.codeUrl) && (
          <div className="flex flex-wrap gap-3">
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={`${action} bg-ink text-paper hover:opacity-85`}>
                <Monitor size={16} aria-hidden="true" /> Live site
              </a>
            )}
            {project.codeUrl && (
              <a href={project.codeUrl} target="_blank" rel="noopener noreferrer" className={`${action} border hover:bg-muted`}>
                <Github size={16} aria-hidden="true" /> Code
              </a>
            )}
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="min-w-0 border-b lg:col-span-8 lg:border-r">
          {(project.videoUrl || project.imageUrl) && (
            <div className="border-b p-6 md:p-8">
              {project.videoUrl ? (
                <ProjectVideo src={project.videoUrl} poster={project.videoPoster ?? project.imageUrl} title={project.title} />
              ) : (
                <div className="relative aspect-[7/4] overflow-hidden rounded-sm border bg-muted">
                  <NextImage
                    src={project.imageUrl!}
                    alt={`${project.title} preview`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 530px, 100vw"
                    className="object-cover object-top"
                  />
                </div>
              )}
            </div>
          )}

          <Block id="about" title="About the Project">
            <p className="max-w-prose text-lg leading-relaxed text-ink-muted">{project.longDescription ?? project.description}</p>
          </Block>

          {!!project.workflow?.length && (
            <Block id="how-it-works" title="How It Works"><NumberedList items={project.workflow} /></Block>
          )}

          {project.featureGroups?.map((group) => (
            <Block key={group.title} id={`features-${group.title.toLowerCase().replace(/\W+/g, "-")}`} title={group.title}>
              {group.note && <p className="mb-4 text-sm text-ink-muted">{group.note}</p>}
              <BulletList items={group.items} />
            </Block>
          ))}

          {!!project.features?.length && (
            <Block id="features" title="Key Features"><BulletList items={project.features} /></Block>
          )}
          {!!project.challenges?.length && (
            <Block id="challenges" title="Challenges"><NumberedList items={project.challenges} /></Block>
          )}
          {!!project.highlights?.length && (
            <Block id="highlights" title="Highlights"><NumberedList items={project.highlights} /></Block>
          )}

          {relatedNotes.length > 0 && (
            <Block id="related-notes" title="Related articles">
              <ul className="divide-y border-y">
                {relatedNotes.map((note) => (
                  <li key={note.slug}>
                    <Link href={`/notes/${note.slug}`} className="flex items-center justify-between gap-5 py-4 font-serif text-xl leading-tight transition-colors hover:text-highlight">
                      {note.title}
                      <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Block>
          )}
        </div>

        <aside className="min-w-0 border-b lg:col-span-4">
          {/* A short sidebar follows the reader. A long one would hide its own end. */}
          <div className={project.limitations?.length ? "" : "lg:sticky lg:top-14"}>
          {project.role && (
            <Block id="role" title="Role"><p className="text-sm font-medium">{project.role}</p></Block>
          )}
          <Block id="stack" title="Tech Stack">
            <ul className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <li key={tech} className="border px-3 py-1.5 font-mono text-xs">{tech}</li>
              ))}
            </ul>
          </Block>
          {hasMetrics && (
            <Block id="metrics" title="Metrics">
              <div className="grid grid-cols-2 gap-4">
                {metricRows.map(([label, value]) => (
                  <div key={label}>
                    <p className="mb-1 font-mono text-xs uppercase tracking-widest text-ink-muted">{label}</p>
                    <p className="text-lg font-bold">{value}</p>
                  </div>
                ))}
                {project.slug === "yaan" && (
                  <Suspense fallback={null}><YaanRiderCount /></Suspense>
                )}
              </div>
            </Block>
          )}
          {!!project.limitations?.length && (
            <Block id="limitations" title="Limitations"><DashedList items={project.limitations} /></Block>
          )}
          {!!project.futureGoals?.length && (
            <Block id="future-goals" title="Future Goals"><DashedList items={project.futureGoals.slice(0, 4)} /></Block>
          )}
          </div>
        </aside>
      </div>

      {galleryGroups.length > 0 && <ProjectGallery gallery={galleryGroups} />}

      <Link href={`/projects/${next.slug}`} className="group flex items-center justify-between gap-6 p-6 transition-colors hover:bg-muted md:p-8">
        <span>
          <span className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted">Next project</span>
          <span className="mt-1 block font-serif text-2xl">{next.title}</span>
        </span>
        <ArrowRight size={20} aria-hidden="true" className="shrink-0 transition-transform group-hover:translate-x-1" />
      </Link>
    </article>
  );
}
