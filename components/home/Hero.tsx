export default function Intro() {
  return (
    <section className="border-b px-6 py-10 md:px-8 md:py-12">
      <h2 className="mb-6 font-serif text-3xl leading-tight uppercase md:text-5xl">
        Meet Your<br />New Favourite<br />Developer
      </h2>
      <p className="mb-8 text-base leading-relaxed text-ink-muted md:text-lg">
        I’m a full-stack product engineer building web and mobile apps with TypeScript, Next.js and React Native.
        I built Yaan’s booking and dispatch platform mostly solo for a client in Indore.
      </p>
      <div className="flex flex-wrap gap-3 text-xs font-bold uppercase tracking-wider sm:gap-4 sm:text-sm">
        <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="bg-ink px-4 py-3 text-paper hover:opacity-85 sm:px-6">Read résumé</a>
        <a href="#contact" className="border border-neutral-300 px-4 py-3 hover:bg-muted sm:px-6 dark:border-neutral-700">Contact</a>
      </div>
    </section>
  );
}
