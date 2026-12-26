import Link from "next/link";
import { EXPERIENCE } from "@/constants";

export default function ExperienceList() {
  return (
    <ol className="divide-y border-b">
      {EXPERIENCE.map(item => (
        <li key={item.company} className="p-6 md:p-8">
          <div className="mb-6 flex flex-wrap justify-between gap-4">
            <div>
              <h2 className="mb-1 font-serif text-3xl">
                {item.company === "Yaan" ? <Link href="/projects/yaan" className="hover:text-purple-500">{item.company}</Link> : item.company}
              </h2>
              <p className="font-mono text-sm uppercase tracking-wider text-ink-muted">{item.role}</p>
            </div>
            <div className="font-mono text-sm text-ink-muted sm:text-right">
              <p>{item.date}</p><p>{item.location}</p>
            </div>
          </div>
          <ul className="max-w-prose list-disc space-y-2 pl-4 text-sm leading-relaxed text-ink-muted marker:text-purple-500">
            {item.description.map(line => <li key={line}>{line}</li>)}
          </ul>
        </li>
      ))}
    </ol>
  );
}
