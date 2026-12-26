import type { Metadata } from "next";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import ExperienceList from "@/components/ExperienceList";
import Education from "@/components/Education";

export const metadata: Metadata = {
  title: "Experience",
  description: "Roles and client work across web and mobile product engineering.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
  return (
    <>
      <PageHeader eyebrow="Experience" title={<>Work <em className="italic">history</em></>}>
        Where I have worked, the products I helped build, and what I was responsible for.
      </PageHeader>
      <Container>
        <ExperienceList variant="full" />
        <div className="mt-24 grid gap-10 border-t border-rule py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-20">
          <p className="font-serif text-4xl leading-tight md:text-5xl">
            <em className="italic">Education</em>
          </p>
          <Education />
        </div>
      </Container>
    </>
  );
}
