import { SKILLS } from "@/constants";

export default function Skills() {
  return (
    <section className="border-b p-6 md:p-8">
      <h2 className="mb-6 font-serif text-2xl italic">Tools &amp; Tech</h2>
      <div className="space-y-6">
        {SKILLS.map(group => (
          <div key={group.category}>
            <h3 className="mb-3 font-mono text-xs uppercase tracking-widest text-ink-muted">{group.category}</h3>
            <ul className="space-y-2 text-sm">
              {group.skills.map(skill => <li key={skill} className="border-b border-dashed pb-1 last:border-0">{skill}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
