import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Intro from "@/components/home/Hero";
import SelectedWork from "@/components/home/SelectedWork";
import NoteList from "@/components/NoteList";
import Skills from "@/components/Skills";
import Education from "@/components/Education";
import GitHubGraph from "@/components/GitHubGraph";
import { EXPERIENCE, SOCIALS } from "@/constants";

export const metadata: Metadata = {
  title: { absolute: "Atharva Raj · Full-stack product engineer" },
  alternates: { canonical: "/" },
  description: "Atharva Raj builds web and mobile products end to end, including Yaan, a live cab platform built for a client.",
};

const github = SOCIALS.find((s) => s.name === "GitHub")!;

function Profile() {
  const latest = EXPERIENCE[0];
  return (
    <>
      <div className="relative h-48 overflow-hidden border-b bg-muted grayscale transition-[filter] duration-500 hover:grayscale-0">
        <Image src="https://i.pinimg.com/1200x/cb/7d/e7/cb7de7eff8a5018aa0ca5a06082f3bda.jpg"
          alt="" priority fill sizes="(min-width: 1024px) 374px, 100vw" className="object-cover" />
      </div>
      <Link href="/experience" className="group block border-b p-6 transition-colors hover:bg-muted md:p-8">
        <h2 className="mb-5 flex items-center justify-between font-serif text-2xl italic group-hover:text-highlight">
          Experience <ArrowRight size={18} className="transition-opacity md:opacity-0 md:group-hover:opacity-100" />
        </h2>
        <h3 className="text-xl font-bold">{latest.company}</h3>
        <p className="mb-4 font-serif text-base text-ink-muted">{latest.role}</p>
        <p className="text-sm text-ink-muted">{latest.description[0]}</p>
      </Link>
    </>
  );
}

export default function HomePage() {
  return (
    <>
      <div className="overflow-hidden border-b px-6 py-10 md:px-12 md:py-20 md:text-center lg:py-24">
        <h1 className="font-serif text-[clamp(2.25rem,11vw,4.5rem)] leading-none tracking-tighter lg:text-9xl">ATHARVA RAJ</h1>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 lg:border-r">
          <Intro />
          <div className="lg:hidden"><Profile /></div>
          <SelectedWork />
          <section className="border-b lg:border-b-0">
            <h2 className="border-b px-6 py-5 font-serif text-2xl italic md:px-8">From the blog</h2>
            <NoteList limit={3} />
            <Link href="/notes" className="group flex items-center justify-between border-t p-6 font-serif text-xl italic transition-colors hover:bg-muted md:p-8">
              View all articles <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </section>
        </div>
        <div className="min-w-0 lg:col-span-5">
          <div className="hidden lg:block"><Profile /></div>
          <Skills />
          <Education />
        </div>
      </div>
      <section className="border-t p-6 md:p-8">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-2xl italic">GitHub contributions</h2>
          <a href={github.link} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 py-1 text-sm text-ink-muted transition-colors hover:text-highlight">
            {github.label} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
        <GitHubGraph />
      </section>
    </>
  );
}
