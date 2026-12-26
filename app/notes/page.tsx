import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import NoteList from "@/components/NoteList";

export const metadata: Metadata = {
  title: "Engineering blog",
  description: "Engineering articles by Atharva Raj on databases, mobile apps, AI and interface design.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  return (
    <>
      <PageHeader title={<>Engineering<br />Notes</>}>Decisions behind my projects, with interactive examples.</PageHeader>
      <NoteList />
    </>
  );
}
