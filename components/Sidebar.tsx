import Image from "next/image";
import { DownloadIcon, LinkIcon, LocationIcon, MailIcon, MarkGithubIcon } from "@primer/octicons-react";
import { ButtonLink } from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import { GITHUB_USERNAME } from "@/config/github";
import { EMAIL, GITHUB_URL, NAME, X_URL } from "@/config/profile";
import { getLinkedInImage, LINKEDIN_PROFILE } from "@/config/social";

const LINKS = [
  { label: GITHUB_USERNAME, href: GITHUB_URL, Icon: MarkGithubIcon },
  { label: "LinkedIn", href: LINKEDIN_PROFILE, Icon: LinkIcon },
  { label: "X", href: X_URL, Icon: LinkIcon },
  { label: EMAIL, href: `mailto:${EMAIL}`, Icon: MailIcon },
];

export default function Sidebar() {
  return (
    <aside aria-label="Profile">
      <div className="flex items-center gap-4 md:block">
        <Image
          src={getLinkedInImage() || "/Shiv_Mahind.png"}
          alt={NAME}
          width={296}
          height={296}
          sizes="(min-width: 768px) 296px, 96px"
          preload
          className="aspect-square w-24 shrink-0 rounded-full border border-border bg-surface object-cover md:w-full"
        />
        <h1 className="text-lg font-semibold text-fg md:mt-4">{NAME}</h1>
      </div>
      <p className="mt-4 text-base text-fg-muted">
        Final-year Computer Engineering student at PCCOE, seeking full-time AI and software engineering roles.
      </p>
      <ButtonLink href="/resume.pdf" download="Shivprasad_Mahind_Resume.pdf" prefetch={false} className="mt-4 w-full">
        <DownloadIcon size={16} /> Download resume
      </ButtonLink>
      <ul className="mt-4 space-y-2 text-sm">
        <li className="flex items-center gap-2 text-fg-muted">
          <LocationIcon size={16} /> Pimpri, Maharashtra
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
