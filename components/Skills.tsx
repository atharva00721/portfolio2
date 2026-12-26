import { SKILLS } from "@/constants";

export default function Skills() {
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {SKILLS.map((group) => (
        <li key={group.category} className="grid gap-3 py-5 lg:grid-cols-[8rem_minmax(0,1fr)] lg:gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted sm:pt-1">{group.category}</p>
          <p className="text-[15px] leading-relaxed text-ink">{group.skills.join(" · ")}</p>
        </li>
      ))}
    </ul>
  );
}
