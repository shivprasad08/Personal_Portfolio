import { DownloadIcon, RepoIcon } from "@primer/octicons-react";
import CopyEmailButton from "@/components/CopyEmailButton";
import ProjectsLink from "@/components/ProjectsLink";
import { profile } from "@/content/profile";
import { trackClick } from "@/lib/analytics";

const ITEM =
  "flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs text-fg transition-colors active:bg-surface-hover";

/** The main actions within reach of the thumb, on phones only. Shown by components/BottomBarTrigger.tsx. */
export default function BottomBar() {
  return (
    <nav
      aria-label="Quick actions"
      className="bottom-bar fixed inset-x-0 bottom-0 z-40 h-(--bottom-bar-height) border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid h-full grid-cols-3">
        <li>
          <a
            href={profile.links.resume}
            download={profile.resumeFileName}
            className={ITEM}
            {...trackClick("resume_download", { source: "bottom-bar" })}
          >
            <DownloadIcon size={20} /> Resume
          </a>
        </li>
        <li>
          <CopyEmailButton source="bottom-bar" email={profile.links.email} look={ITEM} iconSize={20} />
        </li>
        <li>
          <ProjectsLink className={ITEM}>
            <RepoIcon size={20} /> Projects
          </ProjectsLink>
        </li>
      </ul>
    </nav>
  );
}
