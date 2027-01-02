import { ViewTransition } from "react";
import ProjectMark from "@/components/ProjectMark";
import { LazyRaftSim } from "@/components/raft/LazyRaft";
import RaftControls from "@/components/raft/RaftControls";
import RaftDiagram from "@/components/raft/RaftDiagram";
import RaftFrame from "@/components/raft/RaftFrame";
import Box from "@/components/ui/Box";
import Link from "@/components/ui/Link";
import { trackClick } from "@/lib/analytics";
import type { ProjectWithRepo } from "@/lib/github";
import { createDemoCluster } from "@/lib/raft-sim";
import { RAFT_DEMO_ID } from "@/lib/raft-sim/play-event";
import { projectTransition } from "@/lib/view-transitions";

const firstFrame = createDemoCluster();

/** Full-width card that shows how the project works, next to what it does. */
export default function MiniRedisShowcase({ project }: { project: ProjectWithRepo }) {
  const { repo, title, summary, highlights, keyPullRequests = [], caseStudySlug, github } = project;

  const trackRepo = trackClick("repo_click", { project: title });
  const trackCaseStudy = trackClick("case_study_open", { project: title });
  const caseStudy = caseStudySlug && `/work/${caseStudySlug}`;

  return (
    <Box>
      <h3 className="flex items-center gap-2 text-base font-semibold">
        <ProjectMark repo={repo} color={github.primaryLanguage?.color} />
        <Link href={caseStudy ?? github.url} {...(caseStudy ? trackCaseStudy : trackRepo)}>
          <ViewTransition name={projectTransition(repo, "title")} share="morph" default="none">
            <span>{title}</span>
          </ViewTransition>
        </Link>
      </h3>
      <div className="mt-3 grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-4">
        <div id={RAFT_DEMO_ID} className="min-w-0 lg:order-last">
          <LazyRaftSim>
            <RaftFrame
              diagram={<RaftDiagram cluster={firstFrame} />}
              caption={
                <>
                  <p className="motion-reduce:hidden">{firstFrame.caption}</p>
                  <p className="hidden motion-reduce:block">
                    The leader (green ring) copies each write to the others. It is committed once 3 of 5 store it.
                  </p>
                </>
              }
              events={firstFrame.events}
              controls={
                <div className="motion-reduce:hidden">
                  <RaftControls playing hasLeader hasStopped={false} />
                </div>
              }
            />
          </LazyRaftSim>
        </div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm text-fg-muted">{summary}</p>
          <ul className="list-disc space-y-1 pl-4 text-xs text-fg-muted">
            {highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
          <ul className="space-y-1 text-sm">
            <li>
              <Link href={github.url} aria-label={`${title} code`} {...trackRepo}>
                Code
              </Link>
            </li>
            {keyPullRequests.map(({ number, label }) => (
              <li key={number}>
                <Link href={`${github.url}/pull/${number}`}>
                  {label} (#{number})
                </Link>
              </li>
            ))}
            {caseStudy && (
              <li>
                <Link href={caseStudy} aria-label={`${title} case study`} {...trackCaseStudy}>
                  Case study
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </Box>
  );
}
