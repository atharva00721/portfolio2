import Image from "next/image";
import Link from "next/link";
import { Github, Linkedin, Mail, Twitter } from "lucide-react";
import CopyEmailButton from "./CopyEmailButton";
import { EMAIL, PAGES, SOCIALS } from "@/constants";

const icons = { GitHub: Github, LinkedIn: Linkedin, Email: Mail, Twitter };

export default function SiteFooter() {
  return (
    <footer id="contact" className="grid border-t md:grid-cols-2">
      <div className="border-b p-6 md:border-r md:border-b-0 md:px-8 md:py-10">
        <h2 className="mb-4 font-serif text-2xl italic">Let’s build something exceptional together.</h2>
        <Image src="/signature.png" alt="Atharva Thakur" width={256} height={67}
          className="h-auto w-48 opacity-80 hover:opacity-100 md:w-64 dark:invert" />
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
          <a href={`mailto:${EMAIL}`} className="hover:underline">{EMAIL}</a>
          <CopyEmailButton email={EMAIL} />
        </div>
      </div>
      <div className="flex flex-col justify-between p-6 md:px-8 md:py-10">
        <div className="grid grid-cols-2 gap-3">
          {SOCIALS.map(social => {
            const Icon = icons[social.name as keyof typeof icons];
            return (
              <a key={social.name} href={social.link}
                {...(social.link.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                className="flex items-center gap-2 border p-3 text-sm font-medium hover:bg-muted">
                {Icon && <Icon size={17} />} {social.name}
              </a>
            );
          })}
        </div>
        <nav aria-label="Footer" className="-mx-2 mt-6 flex flex-wrap text-sm text-ink-soft">
          {[["/", "Home"], ...PAGES].map(([href, label]) => (
            <Link key={href} href={href} target={href.endsWith(".pdf") ? "_blank" : undefined}
              className="px-2 py-2 underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-rule">
              {label}
            </Link>
          ))}
        </nav>
        <p className="mt-6 font-mono text-xs text-ink-muted">© {new Date().getFullYear()} ATHARVA RAJ SINGH THAKUR</p>
      </div>
    </footer>
  );
}
