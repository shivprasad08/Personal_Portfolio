import type { ReactNode } from "react";
import ContributionActivity from "@/components/ContributionActivity";
import ContributionGraph from "@/components/ContributionGraph";
import { type ListedProject, ProjectMeta, splitProjects } from "@/components/Projects";
import RaftControls from "@/components/raft/RaftControls";
import RaftFrame from "@/components/raft/RaftFrame";
import Box from "@/components/ui/Box";
import { buttonClasses } from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import { COMPACT, WIDE } from "@/components/raft/layout";
import type { ContributionCalendar, MonthActivity } from "@/lib/github/types";

// The parts of the homepage that components/HomePending.tsx shows as grey shapes. They lay out the real text, which
// `.skeleton` in globals.css turns into bars, so they have the size of the real parts at every screen width.

function Skeleton({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div id={id} inert aria-hidden className="skeleton">
      {children}
    </div>
  );
}

const ratio = ({ width, height }: { width: number; height: number }) => ({ aspectRatio: `${width} / ${height}` });

function Highlights({ items, className }: { items: string[]; className: string }) {
  return (
    <ul className={`list-disc space-y-1 pl-4 text-xs ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function ShowcaseSkeleton({ project }: { project: ListedProject }) {
  const { title, summary, highlights, keyPullRequests = [], caseStudySlug } = project;
  const links = ["Code", ...keyPullRequests.map(({ label, number }) => `${label} (#${number})`)];
  if (caseStudySlug) links.push("Case study");
  return (
    <Box>
      <h3 className="text-base font-semibold">{title}</h3>
      <div className="mt-3 grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-4">
        <div className="min-w-0 lg:order-last">
          <RaftFrame
            diagram={
              <>
                <div className="mx-auto w-full max-w-[340px] min-[480px]:hidden" style={ratio(COMPACT)} />
                <div className="mx-auto w-full max-w-[400px] max-[479.98px]:hidden" style={ratio(WIDE)} />
              </>
            }
            caption={null}
            events={[]}
            controls={
              <div className="motion-reduce:hidden">
                <RaftControls playing hasLeader hasStopped={false} />
              </div>
            }
          />
        </div>
        <div className="min-w-0 space-y-3">
          <p className="text-sm">{summary}</p>
          <Highlights items={highlights} className="" />
          <ul className="space-y-1 text-sm">
            {links.map((link) => (
              <li key={link}>{link}</li>
            ))}
          </ul>
        </div>
      </div>
    </Box>
  );
}

function CardSkeleton({ project }: { project: ListedProject }) {
  return (
    <Box bodyClassName="flex flex-col gap-3">
      {project.media && <div className="aspect-[16/10] w-full rounded-md border border-border" />}
      <h3 className="text-sm font-semibold">{project.title}</h3>
      <p className="text-sm">{project.summary}</p>
      <Highlights items={project.highlights} className="flex-1" />
      <ProjectMeta project={project} />
    </Box>
  );
}

export function ProjectsSkeleton({ projects }: { projects: ListedProject[] }) {
  const { showcase, pinned, others } = splitProjects(projects);
  return (
    <Skeleton id="projects">
      <SectionHeading action={<span className="text-sm">View all repositories</span>}>Pinned</SectionHeading>
      <div className="space-y-4">
        {showcase && <ShowcaseSkeleton project={showcase} />}
        <div className="grid gap-4 lg:grid-cols-2">
          {pinned.map((project) => (
            <CardSkeleton key={project.repo} project={project} />
          ))}
        </div>
      </div>
      {others.length > 0 && <div className={`${buttonClasses()} mt-4 w-full`}>Show more projects</div>}
    </Skeleton>
  );
}

export const GraphSkeleton = ({ lastYear }: { lastYear: ContributionCalendar }) => (
  <Skeleton>
    <ContributionGraph lastYear={lastYear} years={[]} />
  </Skeleton>
);

/** One month more than it shows, for the button below them. */
export const ActivitySkeleton = ({ months }: { months: MonthActivity[] }) => (
  <Skeleton>
    <ContributionActivity months={months.slice(0, 3)} profileUrl="" />
  </Skeleton>
);
