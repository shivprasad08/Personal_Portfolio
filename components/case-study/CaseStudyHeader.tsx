import { ViewTransition } from "react";
import { CodeIcon, GitPullRequestIcon, LinkExternalIcon, RepoIcon } from "@primer/octicons-react";
import ProjectMedia from "@/components/ProjectMedia";
import Link from "@/components/ui/Link";
import Pill from "@/components/ui/Pill";
import { profile } from "@/content/profile";
import { trackClick } from "@/lib/analytics";
import type { CaseStudyProject } from "@/lib/case-studies";
import { formatDate } from "@/lib/format";
import { projectTransition } from "@/lib/view-transitions";

interface CaseStudyHeaderProps {
  project: CaseStudyProject;
  isLive: boolean;
  summary: string;
  topics: string[];
  minutes: number;
  updated?: string;
}

const LINK = "inline-flex items-center gap-2 py-1";

/** Title and media have the names of those on the project's card, so that they move here from it. */
export default function CaseStudyHeader({ project, isLive, summary, topics, minutes, updated }: CaseStudyHeaderProps) {
  const { repo, title, media, demoUrl, keyPullRequests = [] } = project;
  const repoUrl = `${profile.links.github}/${repo}`;

  return (
    <header className={`grid items-start gap-6 ${media ? "md:grid-cols-[minmax(0,1fr)_400px]" : ""}`}>
      <div className="min-w-0 space-y-4">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm">
            <li className="flex items-center gap-2">
              <RepoIcon size={16} className="text-fg-muted" />
              <Link href={profile.links.github} className="inline-block py-1">
                {profile.handle}
              </Link>
              <span aria-hidden className="text-fg-muted">
                /
              </span>
            </li>
            <li>
              <Link
                href={repoUrl}
                className="inline-block py-1 font-semibold"
                {...trackClick("repo_click", { project: title })}
              >
                {repo}
              </Link>
            </li>
          </ol>
        </nav>
        <h1 className="font-display text-xl font-semibold tracking-display md:text-2xl">
          <ViewTransition name={projectTransition(repo, "title")} share="morph" default="none">
            <span className="inline-block">{title}</span>
          </ViewTransition>
        </h1>
        <p className="max-w-[744px] text-base text-fg-muted">{summary}</p>
        <p className="text-xs text-fg-muted">
          {minutes} min read
          {updated && (
            <>
              {" · "}Last updated <time dateTime={updated}>{formatDate(updated)}</time>
            </>
          )}
        </p>
        <ul aria-label="Built with" className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <li key={topic}>
              <Pill>{topic}</Pill>
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <li>
            <Link href={repoUrl} className={LINK} {...trackClick("repo_click", { project: title })}>
              <CodeIcon size={16} /> Code
            </Link>
          </li>
          {demoUrl && isLive && (
            <li>
              <Link href={demoUrl} className={LINK} {...trackClick("demo_click", { project: title })}>
                <LinkExternalIcon size={16} /> Live demo
              </Link>
            </li>
          )}
          {keyPullRequests.map(({ number, label }) => (
            <li key={number}>
              <Link href={`${repoUrl}/pull/${number}`} className={LINK}>
                <GitPullRequestIcon size={16} className="shrink-0" /> {label} (#{number})
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {media && (
        <ViewTransition name={projectTransition(repo, "media")} share="morph" default="none">
          <div>
            <ProjectMedia media={media} sizes="(min-width: 768px) 400px, calc(100vw - 32px)" preload />
          </div>
        </ViewTransition>
      )}
    </header>
  );
}
