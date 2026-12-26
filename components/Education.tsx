import { EDUCATION } from "@/constants";

export default function Education() {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">Education</p>
      <h3 className="mt-4 font-serif text-3xl leading-tight md:text-4xl">{EDUCATION.institution}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{EDUCATION.degree}</p>
      <p className="mt-4 font-mono text-xs text-ink-muted">
        {EDUCATION.duration}
        <span aria-hidden="true"> · </span>
        {EDUCATION.location}
      </p>
      <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">
        I founded Echelon Dev Society to mentor students preparing for hackathons. I’ve won five hackathons across campus and national competitions.
      </p>
    </div>
  );
}
