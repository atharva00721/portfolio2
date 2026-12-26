import NextImage from "next/image";
import { ArrowDown, Mail, MapPin } from "lucide-react";
import Container from "@/components/Container";
import Sunburst from "@/components/Sunburst";
import { EMAIL } from "@/constants";

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="py-10 md:py-14">
      <Container className="grid items-center gap-9 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-12 lg:gap-16">
        <div>
          <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-ink-soft md:text-xs">
            <Sunburst className="size-4 shrink-0 text-vermilion" />
            Full-stack product engineer
          </p>

          <h1
            id="hero-title"
            className="mt-6 whitespace-nowrap font-serif text-[clamp(4rem,19vw,6.25rem)] md:text-[clamp(4rem,9vw,7.7rem)] leading-[0.9] tracking-[-0.025em]"
          >
            Atharva <em className="italic">Raj</em>
          </h1>

          <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-ink-soft md:text-xl">
            I build web and mobile apps, from the database to the interface. Most recently, I built Yaan for an electric cab service in Indore.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-5">
            <a
              href="#work"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-6 text-sm font-medium text-paper transition-opacity hover:opacity-85"
            >
              View work
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-ink underline decoration-rule underline-offset-[6px] transition-colors hover:decoration-ink"
            >
              <Mail size={16} aria-hidden="true" />
              Email me
            </a>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-[380px] md:max-w-[520px] md:mx-0 md:justify-self-end">
          <NextImage
            src="/bangalore.webp"
            alt="Black ink architectural engraving of Bangalore with an orange sun"
            width={1536}
            height={1024}
            priority
            sizes="(min-width: 1024px) 420px, (min-width: 768px) 36vw, 90vw"
            className="h-auto w-full mix-blend-multiply dark:mix-blend-screen dark:invert dark:hue-rotate-180"
          />
          <figcaption className="mt-4 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            <MapPin size={12} aria-hidden="true" />
            Bangalore, India
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}
