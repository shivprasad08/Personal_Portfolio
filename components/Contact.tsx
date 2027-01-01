import { LinkIcon, MarkGithubIcon } from "@primer/octicons-react";
import CopyButton from "@/components/CopyButton";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import { EMAIL, GITHUB_URL } from "@/config/profile";
import { LINKEDIN_PROFILE } from "@/config/social";

export default function Contact() {
  return (
    <section id="contact" aria-label="Contact">
      <SectionHeading>Contact</SectionHeading>
      <p className="text-base text-fg">Open to 2027 SDE, backend and AI/ML roles.</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link href={`mailto:${EMAIL}`}>{EMAIL}</Link>
        <CopyButton text={EMAIL} label="Copy email" />
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-muted">
        <li className="flex items-center gap-2">
          <LinkIcon size={16} /> <Link href={LINKEDIN_PROFILE}>LinkedIn</Link>
        </li>
        <li className="flex items-center gap-2">
          <MarkGithubIcon size={16} /> <Link href={GITHUB_URL}>GitHub</Link>
        </li>
      </ul>
    </section>
  );
}
