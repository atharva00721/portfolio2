import Link from "next/link";
import { EXPERIENCE } from "@/constants";

export default function ExperienceList({
  variant = "full",
  limit,
}: {
  variant?: "compact" | "full";
  limit?: number;
}) {
  const items = limit ? EXPERIENCE.slice(0, limit) : EXPERIENCE;

  return (
    <ol className="divide-y divide-rule border-t border-rule">
      {items.map((item, index) => (
        <li
          key={`${item.company}-${item.date}`}
          className="grid gap-4 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-14 md:py-8"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              {String(index + 1).padStart(2, "0")}
            </p>
            <h3 className="mt-3 font-serif text-4xl leading-tight md:text-4xl">{item.company}</h3>
            <p className="mt-2 text-[15px] text-ink-soft">{item.role}</p>
            <p className="mt-4 font-mono text-xs text-ink-muted">
              {item.date}
              <span aria-hidden="true"> · </span>
              <span className="inline">{item.location}</span>
            </p>
          </div>

          {variant === "compact" ? (
            <div className="self-center text-base leading-relaxed text-ink-soft">
              <p>{item.description[0]}</p>
              {item.company === "Yaan" && (
                <Link href="/projects/yaan" className="mt-3 inline-block text-sm font-medium text-ink underline decoration-rule underline-offset-4">Read the case study →</Link>
              )}
            </div>
          ) : (
            <ul className="space-y-4 self-start text-[15px] leading-relaxed text-ink-soft md:pt-10">
              {item.description.map((line) => (
                <li key={line} className="flex gap-4">
                  <span aria-hidden="true" className="mt-[0.7em] h-px w-4 shrink-0 bg-ink-muted" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
