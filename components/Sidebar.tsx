import Image from "next/image";
import {
  DotFillIcon,
  DownloadIcon,
  LinkIcon,
  LocationIcon,
  MailIcon,
  MarkGithubIcon,
} from "@primer/octicons-react";
import Achievements from "@/components/Achievements";
import CopyEmailButton from "@/components/CopyEmailButton";
import StickyAside from "@/components/StickyAside";
import { ButtonLink } from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import { profile } from "@/content/profile";

const { links, education } = profile;

const META_LINKS = [
  { label: links.email, href: `mailto:${links.email}`, Icon: MailIcon },
  { label: "LinkedIn", href: links.linkedin, Icon: LinkIcon },
  { label: "GitHub", href: links.github, Icon: MarkGithubIcon },
  { label: "Kaggle", href: links.kaggle, Icon: LinkIcon },
];

// Hidden until every detail is known; see the TODOs in content/profile.ts.
const research = profile.research.flatMap(({ title, venue, status, link }) =>
  title && venue && status && link ? [{ title, venue, status, link }] : []
);

export default function Sidebar() {
  return (
    <StickyAside label="Profile" className="space-y-4">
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
          <h1 className="text-xl font-semibold text-fg">{profile.name}</h1>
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

      <div className="space-y-2">
        <ButtonLink
          variant="primary"
          href={links.resume}
          download="Shivprasad_Mahind_Resume.pdf"
          prefetch={false}
          className="w-full"
        >
          <DownloadIcon size={16} /> Download resume
        </ButtonLink>
        <CopyEmailButton email={links.email} className="w-full" />
      </div>

      <ul className="space-y-2 text-sm text-fg">
        <li className="flex items-center gap-2">
          <LocationIcon size={16} className="shrink-0 text-fg-muted" /> {profile.location}
        </li>
        {META_LINKS.map(({ label, href, Icon }) => (
          <li key={href} className="flex items-center gap-2">
            <Icon size={16} className="shrink-0 text-fg-muted" />
            <Link href={href} className="min-w-0 break-words">
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <Achievements />

      <section aria-label="Education" className="border-t border-border pt-4">
        <h2 className="text-sm font-semibold text-fg">Education</h2>
        <div className="mt-2 text-xs text-fg-muted">
          <p className="text-fg">{education.degree}</p>
          <p>{education.institution}</p>
          <p>
            {education.end}, CGPA {education.cgpa}
          </p>
        </div>
      </section>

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
