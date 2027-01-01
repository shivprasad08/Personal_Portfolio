import { DotFillIcon, MarkGithubIcon } from "@primer/octicons-react";
import CopyEmailButton from "@/components/CopyEmailButton";
import { LinkedInIcon } from "@/components/ui/BrandIcons";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/content/profile";

export default function Contact() {
  return (
    <section id="contact" aria-label="Contact">
      <SectionHeading>Contact</SectionHeading>
      <p className="flex items-start gap-2 text-base text-fg">
        <DotFillIcon size={16} className="mt-1 shrink-0 text-success" /> {profile.status}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link href={`mailto:${profile.links.email}`}>{profile.links.email}</Link>
        <CopyEmailButton source="contact" email={profile.links.email} />
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-muted">
        <li className="flex items-center gap-2">
          <LinkedInIcon size={16} /> <Link href={profile.links.linkedin}>LinkedIn</Link>
        </li>
        <li className="flex items-center gap-2">
          <MarkGithubIcon size={16} /> <Link href={profile.links.github}>GitHub</Link>
        </li>
      </ul>
    </section>
  );
}
