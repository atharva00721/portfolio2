import type { ReactNode } from "react";
import Container from "@/components/Container";

export default function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="pb-14 pt-16 md:pb-20 md:pt-24">
      <Container>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">{eyebrow}</p>
        <h1 className="mt-5 font-serif text-6xl leading-[0.95] tracking-[-0.015em] md:text-8xl">{title}</h1>
        {children && (
          <div className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-soft md:text-xl">{children}</div>
        )}
      </Container>
    </header>
  );
}
