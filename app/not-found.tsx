import Link from "next/link";
import Container from "@/components/Container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60dvh] flex-col justify-center py-24">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">404</p>
      <h1 className="mt-4 font-serif text-4xl uppercase md:text-6xl">
        Page <em className="italic">not found</em>
      </h1>
      <Link href="/" className="mt-8 inline-flex w-fit py-2 items-center text-sm font-medium underline decoration-rule underline-offset-[6px] transition-colors hover:decoration-ink">
        Back to home
      </Link>
    </Container>
  );
}
