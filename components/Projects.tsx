import { ViewTransition } from "react";
import { RepoIcon, StarIcon } from "@primer/octicons-react";
import MiniRedisShowcase from "@/components/MiniRedisShowcase";
import ProjectMark from "@/components/ProjectMark";
import ProjectMedia from "@/components/ProjectMedia";
import Box from "@/components/ui/Box";
import { buttonClasses } from "@/components/ui/Button";
import LanguageDot from "@/components/ui/LanguageDot";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/content/profile";
import { trackClick } from "@/lib/analytics";
import { formatDate } from "@/lib/format";
import type { ProjectWithRepo } from "@/lib/github";
import { projectTransition } from "@/lib/view-transitions";

/** This project gets the full-width showcase instead of a card. */
const SHOWCASE_REPO = "mini_redis";

export type ListedProject = ProjectWithRepo & { isLive: boolean };

const caseStudyUrl = ({ caseStudySlug }: ListedProject) => caseStudySlug && `/work/${caseStudySlug}`;

export function ProjectMeta({ project }: { project: ListedProject }) {
  const { title, demoUrl, isLive, github } = project;
  const caseStudy = caseStudyUrl(project);
  // Above the link that covers a pinned card.
  const linkClass = "relative inline-flex items-center gap-1";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
      {github.primaryLanguage && <LanguageDot language={github.primaryLanguage} />}
      {github.stars > 0 && (
        <span className="flex items-center gap-1">
          <StarIcon size={12} aria-label="Stars" /> {github.stars}
        </span>
      )}
      {github.pushedAt && <span className="whitespace-nowrap">Updated {formatDate(github.pushedAt)}</span>}
      {demoUrl && (
        <Link
          href={demoUrl}
          muted={!isLive}
          aria-label={`${title} ${isLive ? "live demo" : "demo"}`}
          className={linkClass}
          data-tooltip={isLive ? "Online when last checked" : "Offline when last checked"}
          {...trackClick("demo_click", { project: title })}
        >
          <span className={`h-2 w-2 rounded-pill ${isLive ? "bg-success" : "bg-fg-subtle"}`} />
          {isLive ? "Live" : "Demo"}
        </Link>
      )}
      {caseStudy && (
        <>
          <Link
            href={github.url}
            aria-label={`${title} code`}
            className={linkClass}
            {...trackClick("repo_click", { project: title })}
          >
            Code
          </Link>
          <Link
            href={caseStudy}
            aria-label={`${title} case study`}
            className={linkClass}
            {...trackClick("case_study_open", { project: title })}
          >
            Case study
          </Link>
        </>
      )}
    </div>
  );
}

/** The whole card opens the case study, or the repository if there is none. */
function PinnedCard({ project, className = "" }: { project: ListedProject; className?: string }) {
  const { repo, title, summary, highlights, media, github } = project;
  const caseStudy = caseStudyUrl(project);
  return (
    <Box
      className={`relative transition-colors hover:border-fg-subtle hover:bg-surface-hover ${className}`}
      bodyClassName="flex flex-col gap-3"
    >
      {media && (
        <ViewTransition name={projectTransition(repo, "media")} share="morph" default="none">
          <div>
            <ProjectMedia media={media} />
          </div>
        </ViewTransition>
      )}
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <ProjectMark repo={repo} color={github.primaryLanguage?.color} />
        <Link
          href={caseStudy ?? github.url}
          className="after:absolute after:inset-0"
          {...trackClick(caseStudy ? "case_study_open" : "repo_click", { project: title })}
        >
          <ViewTransition name={projectTransition(repo, "title")} share="morph" default="none">
            <span>{title}</span>
          </ViewTransition>
        </Link>
      </h3>
      <p className="text-sm text-fg-muted">{summary}</p>
      <ul className="flex-1 list-disc space-y-1 pl-4 text-xs text-fg-muted">
        {highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
      <ProjectMeta project={project} />
    </Box>
  );
}

export function splitProjects(projects: ListedProject[]) {
  const showcase = projects.find((project) => project.repo === SHOWCASE_REPO);
  return {
    showcase,
    pinned: projects.filter((project) => project.featured && project !== showcase),
    others: projects.filter((project) => !project.featured),
  };
}

export default function Projects({ projects }: { projects: ListedProject[] }) {
  const { showcase, pinned, others } = splitProjects(projects);

  return (
    <section id="projects" aria-label="Projects">
      <SectionHeading
        action={
          <Link href={`${profile.links.github}?tab=repositories`} className="text-sm">
            View all repositories
          </Link>
        }
      >
        Pinned
      </SectionHeading>

      <div className="space-y-4">
        {showcase && <MiniRedisShowcase project={showcase} />}
        <div className="grid gap-4 lg:grid-cols-2">
          {pinned.map((project, i) => (
            <PinnedCard
              key={project.repo}
              project={project}
              className={i < 2 ? "enter-tall [--enter-order:3]" : undefined}
            />
          ))}
        </div>
      </div>

      {others.length > 0 && (
        <details className="disclosure group mt-4">
          <summary className={`${buttonClasses()} w-full [&::-webkit-details-marker]:hidden`}>
            <span className="group-open:hidden">Show more projects</span>
            <span className="hidden group-open:inline">Show fewer projects</span>
          </summary>
          <Box className="mt-4">
            <ul className="divide-y divide-border-muted">
              {others.map((project) => (
                <li key={project.repo} className="space-y-1 py-4 first:pt-0 last:pb-0">
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <RepoIcon size={16} className="shrink-0 text-fg-muted" />
                    <Link href={project.github.url} {...trackClick("repo_click", { project: project.title })}>
                      {project.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-fg-muted">{project.summary}</p>
                  <ProjectMeta project={project} />
                </li>
              ))}
            </ul>
          </Box>
        </details>
      )}
    </section>
  );
}
