import Image from "next/image";
import { DownloadIcon, LinkIcon, LocationIcon, MailIcon, MarkGithubIcon } from "@primer/octicons-react";
import { ButtonLink } from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import { profile } from "@/content/profile";

const LINKS = [
  { label: profile.handle, href: profile.links.github, Icon: MarkGithubIcon },
  { label: "LinkedIn", href: profile.links.linkedin, Icon: LinkIcon },
  { label: "X", href: profile.links.x, Icon: LinkIcon },
  { label: profile.links.email, href: `mailto:${profile.links.email}`, Icon: MailIcon },
];

export default function Sidebar() {
  return (
    <aside aria-label="Profile">
      <div className="flex items-center gap-4 md:block">
        <Image
          src="/Shiv_Mahind.png"
          alt={profile.name}
          width={296}
          height={296}
          sizes="(min-width: 768px) 296px, 96px"
          preload
          className="aspect-square w-24 shrink-0 rounded-full border border-border bg-surface object-cover md:w-full"
        />
        <h1 className="text-lg font-semibold text-fg md:mt-4">{profile.name}</h1>
      </div>
      <p className="mt-4 text-base text-fg-muted">
        {profile.headline}
      </p>
      <ButtonLink href={profile.links.resume} download="Shivprasad_Mahind_Resume.pdf" prefetch={false} className="mt-4 w-full">
        <DownloadIcon size={16} /> Download resume
      </ButtonLink>
      <ul className="mt-4 space-y-2 text-sm">
        <li className="flex items-center gap-2 text-fg-muted">
          <LocationIcon size={16} /> {profile.location}
        </li>
        {LINKS.map(({ label, href, Icon }) => (
          <li key={href} className="flex items-center gap-2 text-fg-muted">
            <Icon size={16} />
            <Link href={href} className="min-w-0 break-words">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
