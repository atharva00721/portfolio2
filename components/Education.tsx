import { EDUCATION } from "@/constants";

export default function Education() {
  return (
    <section className="p-6 md:p-8">
      <h2 className="mb-6 font-serif text-2xl italic">Education</h2>
      <h3 className="font-bold uppercase tracking-wide">{EDUCATION.institution}</h3>
      <p className="mb-2 font-mono text-xs text-ink-muted">{EDUCATION.duration}</p>
      <p className="text-sm italic text-ink-muted">{EDUCATION.degree}</p>
      <p className="mt-4 inline-block border border-dashed border-neutral-500 px-2 py-1 font-mono text-xs uppercase">{EDUCATION.location}</p>
      <p className="mt-5 max-w-prose text-sm leading-relaxed text-ink-muted">
        I founded Echelon Dev Society to mentor students preparing for hackathons. I’ve won five hackathons across campus and national competitions.
      </p>
    </section>
  );
}
