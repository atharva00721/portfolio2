import type { Metadata } from "next";
import Container from "@/components/Container";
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
      <PageHeader
        eyebrow="Blog"
        title={
          <>
            Engineering <em className="italic">notes</em>
          </>
        }
      >
        I write about the decisions behind my projects. Try the examples, change the inputs and see where the
        designs break.
      </PageHeader>
      <Container className="pb-24 md:pb-32">
        <NoteList />
      </Container>
    </>
  );
}
