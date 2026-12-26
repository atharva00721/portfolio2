import type { ReactNode } from "react";

export default function PageHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className="border-b px-6 py-10 md:px-8 md:py-14">
      <h1 className="font-serif text-3xl leading-tight uppercase md:text-5xl">{title}</h1>
      {children && <div className="mt-4 max-w-prose text-base leading-relaxed text-ink-muted md:text-lg">{children}</div>}
    </header>
  );
}
