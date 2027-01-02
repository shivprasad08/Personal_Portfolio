import Image from "next/image";
import {
  DotFillIcon,
  DownloadIcon,
  LocationIcon,
  MailIcon,
  MarkGithubIcon,
} from "@primer/octicons-react";
import BottomBarTrigger from "@/components/BottomBarTrigger";
import CopyEmailButton from "@/components/CopyEmailButton";
import LatestActivity from "@/components/LatestActivity";
import StickyAside from "@/components/StickyAside";
import { KaggleIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { ButtonLink } from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import { profile } from "@/content/profile";
import { trackClick } from "@/lib/analytics";
import type { Commit } from "@/lib/github/types";

const { links } = profile;

const META_LINKS = [
  { name: "Email", label: links.email, href: `mailto:${links.email}`, Icon: MailIcon },
  { name: "LinkedIn", label: "LinkedIn", href: links.linkedin, Icon: LinkedInIcon },
  { name: "GitHub", label: "GitHub", href: links.github, Icon: MarkGithubIcon },
  { name: "Kaggle", label: "Kaggle", href: links.kaggle, Icon: KaggleIcon },
];

// Hidden until every detail is known; see the TODOs in content/profile.ts.
const research = profile.research.flatMap(({ title, venue, status, link }) =>
  title && venue && status && link ? [{ title, venue, status, link }] : []
);

export default function Sidebar({ latestCommit }: { latestCommit: Commit | null }) {
  return (
    <StickyAside label="Profile" className="enter space-y-4">
      <div className="flex items-center gap-4 md:block">
        <Image
          src="/Shiv_Mahind.png"
          alt={profile.name}
          width={240}
          height={240}
          sizes="(min-width: 768px) 240px, 96px"
          preload
          fetchPriority="high"
          className="aspect-square w-24 shrink-0 rounded-full border border-border bg-surface object-cover md:w-60"
        />
        <div className="min-w-0 md:mt-4">
          <h1 className="font-display text-xl leading-tight font-semibold tracking-display text-fg md:text-2xl md:whitespace-nowrap">{profile.name}</h1>
          <p className="text-lg text-fg-muted">{profile.handle}</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-base font-semibold text-fg">{profile.headline}</p>
        <p className="text-sm text-fg">{profile.bio}</p>
      </div>

      <p className="flex items-start gap-2 text-sm text-fg">
        <DotFillIcon size={16} className="mt-[2px] shrink-0 text-success" /> {profile.shortStatus}
      </p>

      <BottomBarTrigger className="space-y-2">
        <ButtonLink
          variant="primary"
          href={links.resume}
          download={profile.resumeFileName}
          prefetch={false}
          {...trackClick("resume_download", { source: "sidebar" })}
          className="w-full"
        >
          <DownloadIcon size={16} /> Download resume
        </ButtonLink>
        <CopyEmailButton source="sidebar" email={links.email} className="w-full" />
      </BottomBarTrigger>

      <div className="space-y-2 text-sm text-fg">
        <p className="flex items-center gap-2">
          <LocationIcon size={16} className="shrink-0 text-fg-muted" /> {profile.location}
        </p>
        {/* A row of icon buttons on phones, a list from 768px up. */}
        <ul className="flex gap-2 md:block md:space-y-2">
          {META_LINKS.map(({ name, label, href, Icon }) => (
            <li key={name}>
              <Link
                href={href}
                // Wider screens show the label.
                data-tooltip={name}
                data-tooltip-max={767}
                className="flex h-12 w-12 items-center justify-center gap-2 rounded-md border border-border bg-surface md:h-auto md:w-auto md:justify-start md:border-0 md:bg-transparent"
              >
                <Icon size={16} className="shrink-0 text-fg-muted" />
                <span className="sr-only min-w-0 break-words md:not-sr-only">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {latestCommit && <LatestActivity commit={latestCommit} />}

      {research.length > 0 && (
        <section aria-label="Research" className="border-t border-border pt-4">
          <h2 className="text-sm font-semibold text-fg">Research</h2>
          <ul className="mt-2 space-y-2 text-xs text-fg-muted">
            {research.map(({ title, venue, status, link }) => (
              <li key={link}>
                <Link href={link}>{title}</Link>
                <p>
                  {venue}, {status}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </StickyAside>
  );
}
