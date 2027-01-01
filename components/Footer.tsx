import Link from "@/components/ui/Link";
import { profile } from "@/content/profile";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-xs text-fg-muted">
        <span className="md:mr-auto">© {new Date().getFullYear()} {profile.name}</span>
        <Link muted href={`mailto:${profile.links.email}`}>{profile.links.email}</Link>
        <Link muted href={profile.links.github}>GitHub</Link>
        <Link muted href={profile.links.linkedin}>LinkedIn</Link>
      </div>
    </footer>
  );
}
