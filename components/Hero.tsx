import { Download, ArrowRight, ExternalLink } from "lucide-react";
import { GITHUB_USERNAME } from "@/config/github";

export default function Hero() {
  return (
    <section id="hero" aria-label="Introduction" className="container mx-auto px-4 lg:px-8 py-16">
      <h1 className="text-xl font-semibold text-fg">Shivprasad Mahind</h1>
      <p className="mt-2 text-base text-fg-muted">
        Final-year Computer Engineering student at PCCOE, seeking full-time AI and software engineering roles.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
        <a
          href="#projects"
          className="inline-flex items-center gap-2 rounded-md bg-success-emphasis px-4 py-2 font-semibold text-white transition-colors hover:bg-success-emphasis/90"
        >
          View projects <ArrowRight size={16} aria-hidden />
        </a>
        <a
          href="/resume.pdf"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 font-semibold text-fg transition-colors hover:bg-surface-hover"
        >
          Download resume <Download size={16} aria-hidden />
        </a>
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-accent hover:underline"
        >
          GitHub <ExternalLink size={16} aria-hidden />
        </a>
      </div>
    </section>
  );
}
