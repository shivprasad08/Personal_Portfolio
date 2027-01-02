import Link from "next/link";
import { DownloadIcon, MarkGithubIcon } from "@primer/octicons-react";
import CommandMenu from "@/components/command/CommandMenu";
import { ButtonLink } from "@/components/ui/Button";
import { profile } from "@/content/profile";
import { trackClick } from "@/lib/analytics";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-surface">
      <nav aria-label="Main" className="mx-auto flex h-full max-w-page items-center justify-between px-4">
        <Link href="/" aria-label={`S. (${profile.name}, home)`} className="py-2 text-lg font-semibold text-fg">
          S.
        </Link>
        <div className="flex items-center gap-2 text-fg">
          <CommandMenu links={profile.links} resumeFileName={profile.resumeFileName} />
          <ButtonLink
            variant="primary"
            size="small"
            href={profile.links.resume}
            download={profile.resumeFileName}
            prefetch={false}
            // 44px to touch, 36px to see.
            className="relative max-md:hidden after:absolute after:inset-x-0 after:-inset-y-1"
            {...trackClick("resume_download", { source: "nav" })}
          >
            <DownloadIcon size={16} /> Resume
          </ButtonLink>
          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            data-tooltip=""
            className="-mr-3 p-3 transition-colors hover:text-accent"
          >
            <MarkGithubIcon size={20} className="block" />
          </a>
        </div>
      </nav>
    </header>
  );
}
