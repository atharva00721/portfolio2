import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Container from "@/components/Container";
import Hero from "@/components/home/Hero";
import SelectedWork from "@/components/home/SelectedWork";
import ExperienceList from "@/components/ExperienceList";
import NoteList from "@/components/NoteList";
import Skills from "@/components/Skills";
import Education from "@/components/Education";
import GitHubGraph from "@/components/GitHubGraph";
import { PROJECTS, SOCIALS } from "@/constants";

export const metadata: Metadata = {
  title: { absolute: "Atharva Raj · Full-stack product engineer" },
  alternates: { canonical: "/" },
  description:
    "Atharva Raj builds web and mobile products end to end, including Yaan, a live cab platform built for a client.",
};

function SectionHeading({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <h2 id={id} className="font-serif text-5xl leading-none tracking-[-0.015em] md:text-6xl">
        {title}
      </h2>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 pb-1 text-sm font-medium underline decoration-rule underline-offset-[6px] transition-colors hover:decoration-ink"
      >
        {linkLabel}
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function HomePage() {
  const featured = PROJECTS.filter((project) => project.featured);
  const [flagship, ...rest] = featured;
  const previews = rest.slice(0, 3);

  return (
    <>
      <Hero />

      {flagship && <SelectedWork flagship={flagship} previews={previews} />}

      <section aria-labelledby="experience-title" className="border-t border-rule py-14 md:py-16">
        <Container>
          <SectionHeading id="experience-title" title="Experience" href="/experience" linkLabel="Full history" />
          <div className="mt-9">
            <ExperienceList variant="compact" />
          </div>
        </Container>
      </section>

      <section aria-labelledby="notes-title" className="border-t border-rule py-14 md:py-16">
        <Container>
          <SectionHeading id="notes-title" title="Engineering notes" href="/notes" linkLabel="All articles" />
          <div className="mt-9">
            <NoteList limit={3} />
          </div>
        </Container>
      </section>

      <section aria-labelledby="stack-title" className="border-t border-rule py-14 md:py-16">
        <Container className="grid gap-16 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-20">
          <div>
            <h2 id="stack-title" className="font-serif text-5xl leading-none tracking-[-0.015em] md:text-6xl">
              Technologies
            </h2>
            <div className="mt-12">
              <Skills />
            </div>
          </div>
          <div className="md:pt-[7.5rem]">
            <Education />
          </div>
        </Container>
      </section>

      <section aria-labelledby="activity-title" className="border-t border-rule py-14 md:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="activity-title" className="font-serif text-5xl leading-none tracking-[-0.015em] md:text-6xl">
              Activity
            </h2>
            <a
              href={SOCIALS.find((social) => social.name === "GitHub")?.link ?? "https://github.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 pb-1 text-sm font-medium underline decoration-rule underline-offset-[6px] transition-colors hover:decoration-ink"
            >
              GitHub profile
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="mt-12">
            <GitHubGraph />
          </div>
        </Container>
      </section>
    </>
  );
}
