import { RepoIcon, StarIcon } from "@primer/octicons-react";
import Box from "@/components/ui/Box";
import { buttonClasses } from "@/components/ui/Button";
import LanguageDot from "@/components/ui/LanguageDot";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/content/profile";
import { formatDate } from "@/lib/format";
import type { ProjectWithRepo } from "@/lib/github";

function ProjectName({ title, github }: ProjectWithRepo) {
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold">
      <RepoIcon size={16} className="shrink-0 text-fg-muted" />
      <Link href={github.url}>{title}</Link>
    </h3>
  );
}

function ProjectMeta({ title, demoUrl, caseStudySlug, github }: ProjectWithRepo) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-muted">
      {github.primaryLanguage && <LanguageDot language={github.primaryLanguage} />}
      {github.stars > 0 && (
        <span className="flex items-center gap-1">
          <StarIcon size={12} aria-label="Stars" /> {github.stars}
        </span>
      )}
      {github.pushedAt && (
        <span className="whitespace-nowrap">
          Updated {formatDate(github.pushedAt)}
        </span>
      )}
      {demoUrl && (
        <Link href={demoUrl} aria-label={`${title} demo`}>
          Demo
        </Link>
      )}
      {caseStudySlug && (
        <Link href={`/projects/${caseStudySlug}`} aria-label={`${title} case study`}>
          Case study
        </Link>
      )}
    </div>
  );
}

export default function Projects({ projects }: { projects: ProjectWithRepo[] }) {
  const pinned = projects.filter((project) => project.featured);
  const others = projects.filter((project) => !project.featured);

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

      <div className="grid gap-4 lg:grid-cols-2">
        {pinned.map((project) => (
          <Box key={project.repo} bodyClassName="flex flex-col gap-3">
            <ProjectName {...project} />
            <p className="text-sm text-fg-muted">{project.summary}</p>
            <ul className="flex-1 list-disc space-y-1 pl-4 text-xs text-fg-muted">
              {project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            <ProjectMeta {...project} />
          </Box>
        ))}
      </div>

      {others.length > 0 && (
        <details className="group mt-4">
          <summary className={`${buttonClasses()} w-full [&::-webkit-details-marker]:hidden`}>
            <span className="group-open:hidden">Show more projects</span>
            <span className="hidden group-open:inline">Show fewer projects</span>
          </summary>
          <Box className="mt-4">
            <ul className="divide-y divide-border-muted">
              {others.map((project) => (
                <li key={project.repo} className="space-y-1 py-4 first:pt-0 last:pb-0">
                  <ProjectName {...project} />
                  <p className="text-sm text-fg-muted">{project.summary}</p>
                  <ProjectMeta {...project} />
                </li>
              ))}
            </ul>
          </Box>
        </details>
      )}
    </section>
  );
}
