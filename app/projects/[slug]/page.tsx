import type { Metadata } from "next";
import Link from "next/link";
import NextImage from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Container from "@/components/Container";
import YaanRiderCount from "@/components/YaanRiderCount";
import ProjectGallery from "@/components/views/ProjectGallery";
import { PROJECTS } from "@/constants";
import { NOTES } from "@/content/articles";
import type { Project } from "@/types";

type Params = { params: Promise<{ slug: string }> };

function findProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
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
    <section aria-labelledby={id} className="border-t border-rule pt-10">
      <h2 id={id} className="font-serif text-3xl leading-tight md:text-4xl">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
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

  const relatedNotes = NOTES.filter((note) => note.project === project.slug);
  const galleryGroups = [
    ...(project.gallery ?? []),
    ...(project.screenshots?.length
      ? [{ title: "Screenshots", layout: "wide" as const, images: project.screenshots }]
      : []),
  ];

  return (
    <article>
      <Container className="pt-12 md:pt-16">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          All projects
        </Link>

        <header className="mt-14 grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              {project.category}
              {project.featured && (
                <>
                  <span aria-hidden="true"> · </span>
                  Featured
                </>
              )}
            </p>
            <h1 className="mt-5 font-serif text-6xl leading-[0.92] tracking-[-0.02em] md:text-8xl">{project.title}</h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-soft md:text-xl">{project.description}</p>
          </div>

          {(project.demoUrl || project.codeUrl) && (
            <div className="flex flex-wrap gap-3">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-85"
                >
                  Visit {hostname(project.demoUrl)}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              {project.codeUrl && (
                <a
                  href={project.codeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-rule px-5 text-sm font-medium text-ink transition-colors hover:border-ink-muted"
                >
                  Source code
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </header>

        {project.videoUrl ? (
          <figure className="mt-14 overflow-hidden rounded-[4px] border border-rule bg-ink/[0.04]">
            <video
              src={project.videoUrl}
              controls
              poster={project.slug === "yaan" ? "/yaan/tour-poster.webp" : project.imageUrl}
              preload="metadata"
              playsInline
              aria-label={`${project.title} walkthrough video`}
              className="block h-auto w-full"
            />
          </figure>
        ) : project.imageUrl ? (
          <figure className="relative mt-14 aspect-[16/10] overflow-hidden rounded-[4px] border border-rule bg-ochre/40">
            <NextImage
              src={project.imageUrl}
              alt={`${project.title} preview`}
              fill
              priority
              sizes="(min-width: 1100px) 1020px, 100vw"
              className="object-contain"
            />
          </figure>
        ) : null}
      </Container>

      <Container className="mt-20 grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-16 lg:col-span-7">
          <Block id="overview" title="Overview">
            <p className="text-lg leading-relaxed text-ink-soft">{project.longDescription ?? project.description}</p>
          </Block>

          {relatedNotes.length > 0 && (
            <Block id="related-notes" title="Engineering notes">
              {relatedNotes.map((note) => (
                <Link key={note.slug} href={`/notes/${note.slug}`} className="flex items-center justify-between gap-5 border-b border-rule py-4 hover:text-vermilion">
                  {note.title}
                  <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </Block>
          )}

          {project.workflow && project.workflow.length > 0 && (
            <Block id="how-it-works" title="How it works">
              <ol className="divide-y divide-rule border-y border-rule">
                {project.workflow.map((step, i) => (
                  <li key={step} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-5 text-[15px] leading-relaxed text-ink-soft">
                    <span className="font-mono text-[11px] text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </Block>
          )}

          {project.featureGroups?.map((group) => (
            <Block key={group.title} id={`features-${group.title.toLowerCase().replace(/\W+/g, "-")}`} title={group.title}>
              {group.note && <p className="mb-6 text-sm text-ink-soft">{group.note}</p>}
              <ul className="grid gap-x-10 gap-y-5 md:grid-cols-2">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-ink-muted" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Block>
          ))}

          {project.features && project.features.length > 0 && (
            <Block id="features" title="Key features">
              <ul className="grid gap-x-10 gap-y-5 md:grid-cols-2">
                {project.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-ink-muted" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {project.highlights && project.highlights.length > 0 && (
            <Block id="highlights" title="Highlights">
              <ul className="space-y-5">
                {project.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-4 text-[15px] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-4 shrink-0 bg-ink-muted" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          {project.challenges && project.challenges.length > 0 && (
            <Block id="challenges" title="Engineering challenges">
              <ol className="divide-y divide-rule border-y border-rule">
                {project.challenges.map((challenge, i) => {
                  const [lead, rest] = splitLead(challenge);
                  return (
                    <li key={challenge} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-6 text-[15px] leading-relaxed text-ink-soft">
                      <span className="font-mono text-[11px] text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                      <p>
                        {lead && <span className="mb-1 block font-serif text-xl italic text-ink">{lead}</span>}
                        {rest}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </Block>
          )}
        </div>

        <aside className="space-y-12 lg:col-span-4 lg:col-start-9 lg:self-start lg:pt-0">
          {project.role && (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Role</p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink">{project.role}</p>
            </div>
          )}

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Stack</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <li key={tech} className="rounded-full border border-rule px-3 py-1 font-mono text-[11px] text-ink-soft">
                  {tech}
                </li>
              ))}
            </ul>
          </div>

          {hasMetrics && (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Metrics</p>
              <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-7 border-y border-rule py-6">
                {metricRows.map(([label, value]) => (
                  <div key={label}>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">{label}</p>
                    <p className="mt-1.5 font-serif text-2xl leading-tight">{value}</p>
                  </div>
                ))}
                {project.slug === "yaan" && (
                  <Suspense fallback={null}>
                    <YaanRiderCount />
                  </Suspense>
                )}
              </div>
            </div>
          )}

          {project.limitations && project.limitations.length > 0 && (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Limitations</p>
              <ul className="mt-4 divide-y divide-rule border-y border-rule">
                {project.limitations.map((item) => (
                  <li key={item} className="py-3.5 text-[15px] leading-relaxed text-ink-soft">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.futureGoals && project.futureGoals.length > 0 && (
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Next</p>
              <ul className="mt-4 space-y-3">
                {project.futureGoals.slice(0, 4).map((goal) => (
                  <li key={goal} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft">
                    <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-ink-muted" />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </Container>

      {galleryGroups.length > 0 && (
        <Container className="mt-24 md:mt-28">
          <section aria-labelledby="gallery-title">
            <h2 id="gallery-title" className="font-serif text-4xl leading-tight md:text-5xl">
              Gallery
            </h2>
            <div className="mt-6">
              <ProjectGallery gallery={galleryGroups} />
            </div>
          </section>
        </Container>
      )}

      <Container className="mt-24 border-t border-rule py-16 md:mt-28 md:py-20">
        <Link
          href="/projects"
          className="group inline-flex items-center gap-3 font-serif text-3xl underline decoration-rule underline-offset-[8px] transition-colors hover:decoration-ink md:text-4xl"
        >
          <ArrowLeft size={24} aria-hidden="true" className="transition-transform group-hover:-translate-x-1" />
          All projects
        </Link>
      </Container>
    </article>
  );
}
