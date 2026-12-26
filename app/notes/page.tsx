import type { Metadata } from "next";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import NoteList from "@/components/NoteList";

export const metadata: Metadata = {
  title: "Notes",
  description: "Engineering notes on the decisions behind the work: failure cases, data integrity and how to test them.",
  alternates: { canonical: "/notes" },
};

export default function NotesPage() {
  return (
    <>
      <PageHeader eyebrow="Notes" title={<>Engineering <em className="italic">notes</em></>}>
        Short write-ups on the decisions behind the work, from the failure case to the test I would write for it.
      </PageHeader>
      <Container className="pb-24 md:pb-32">
        <NoteList />
      </Container>
    </>
  );
}
