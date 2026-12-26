import type { Metadata } from "next";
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
      <PageHeader title={<>Work<br />History</>}>My professional journey and contributions.</PageHeader>
      <ExperienceList />
      <Education />
    </>
  );
}
