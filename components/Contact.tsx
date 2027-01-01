import { LinkIcon, MarkGithubIcon } from "@primer/octicons-react";
import CopyButton from "@/components/CopyButton";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/content/profile";

export default function Contact() {
  return (
    <section id="contact" aria-label="Contact">
      <SectionHeading>Contact</SectionHeading>
      <p className="text-base text-fg">{profile.status}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link href={`mailto:${profile.links.email}`}>{profile.links.email}</Link>
        <CopyButton text={profile.links.email} label="Copy email" />
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-muted">
        <li className="flex items-center gap-2">
          <LinkIcon size={16} /> <Link href={profile.links.linkedin}>LinkedIn</Link>
        </li>
        <li className="flex items-center gap-2">
          <MarkGithubIcon size={16} /> <Link href={profile.links.github}>GitHub</Link>
        </li>
      </ul>
    </section>
  );
}
