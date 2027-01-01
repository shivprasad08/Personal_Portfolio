import Link from "@/components/ui/Link";
import { EMAIL, GITHUB_URL, NAME } from "@/config/profile";
import { LINKEDIN_PROFILE } from "@/config/social";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-xs text-fg-muted">
        <span className="md:mr-auto">© {new Date().getFullYear()} {NAME}</span>
        <Link muted href={`mailto:${EMAIL}`}>{EMAIL}</Link>
        <Link muted href={GITHUB_URL}>GitHub</Link>
        <Link muted href={LINKEDIN_PROFILE}>LinkedIn</Link>
      </div>
    </footer>
  );
}
