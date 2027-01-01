"use client";

import { useState } from "react";
import { RepoIcon, StarIcon } from "@primer/octicons-react";
import Box from "@/components/ui/Box";
import Button from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import Pill from "@/components/ui/Pill";
import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/content/profile";
import type { ProjectWithRepo } from "@/lib/github";

export default function Projects({ projects }: { projects: ProjectWithRepo[] }) {
  const [showAll, setShowAll] = useState(false);

  return (
    <section id="projects" aria-label="Projects">
      <SectionHeading
        action={
          <Link href={`${profile.links.github}?tab=repositories`} className="text-sm">
            View all repositories
          </Link>
        }
      >
        Projects
      </SectionHeading>

      <div className="grid gap-4 lg:grid-cols-2">
        {projects
          .filter((project) => showAll || project.featured)
          .map(({ repo, title, summary, demoUrl, github }) => (
            <Box key={repo} bodyClassName="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <RepoIcon size={16} className="shrink-0 text-fg-muted" />
                <h3 className="text-sm font-semibold">
                  <Link href={github.url}>{title}</Link>
                </h3>
              </div>
              <p className="flex-1 text-sm text-fg-muted">{summary}</p>
              {github.topics.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {github.topics.map((topic) => (
                    <Pill key={topic}>{topic}</Pill>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-4 text-xs text-fg-muted">
                {github.primaryLanguage && (
                  <span className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-pill"
                      style={{ backgroundColor: github.primaryLanguage.color ?? undefined }}
                    />
                    {github.primaryLanguage.name}
                  </span>
                )}
                {github.stars > 0 && (
                  <span className="flex items-center gap-1">
                    <StarIcon size={16} aria-label="Stars" /> {github.stars}
                  </span>
                )}
                {demoUrl && (
                  <Link href={demoUrl} aria-label={`${title} live demo`} className="ml-auto">
                    Live demo
                  </Link>
                )}
              </div>
            </Box>
          ))}
      </div>

      <div className="mt-4 flex justify-center">
        <Button onClick={() => setShowAll(!showAll)}>{showAll ? "Show less" : "Show more"}</Button>
      </div>
    </section>
  );
}
