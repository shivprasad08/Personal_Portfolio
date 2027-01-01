import type { Metadata } from "next";
import { ChevronLeftIcon, ChevronRightIcon } from "@primer/octicons-react";
import NextLink from "next/link";
import CaseStudyHeader from "@/components/case-study/CaseStudyHeader";
import { BackToProjects } from "@/components/case-study/ReturnToProjects";
import { SideContents, TopContents } from "@/components/case-study/TableOfContents";
import { profile } from "@/content/profile";
import { caseStudies, type CaseStudyProject, getCaseStudy } from "@/lib/case-studies";
import { getLiveDemos } from "@/lib/demos";

// Built with the site, like the homepage, and the demo check is repeated every six hours.
export const revalidate = 21600;
export const dynamicParams = false;

export const generateStaticParams = () => caseStudies.map(({ caseStudySlug }) => ({ slug: caseStudySlug }));

type Props = PageProps<"/work/[slug]">;

/** `dynamicParams` leaves only slugs from `caseStudies`. */
const findProject = (slug: string) => caseStudies.find(({ caseStudySlug }) => caseStudySlug === slug)!;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const title = `${findProject(slug).title} case study`;
  const { summary: description, updatedAt } = await getCaseStudy(slug);
  const url = `/work/${slug}`;
  const images = [{ url: "/og", width: 1200, height: 630, alt: profile.name }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: profile.name, title, description, images, modifiedTime: updatedAt },
    twitter: { card: "summary_large_image", title, description, images: ["/og"] },
  };
}

function Neighbour({ project, direction }: { project: CaseStudyProject; direction: "Previous" | "Next" }) {
  const isNext = direction === "Next";
  const Icon = isNext ? ChevronRightIcon : ChevronLeftIcon;
  return (
    <NextLink
      href={`/work/${project.caseStudySlug}`}
      className={`flex items-center gap-4 rounded-md border border-border bg-surface p-4 transition-colors hover:border-fg-subtle hover:bg-surface-hover ${
        isNext ? "flex-row-reverse text-right sm:col-start-2" : ""
      }`}
    >
      <Icon size={16} className="shrink-0 text-fg-muted" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-fg-muted">{direction}</span>
        <span className="block text-sm font-semibold text-accent">{project.title}</span>
      </span>
    </NextLink>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = findProject(slug);
  const [{ Content, outline, ...meta }, liveDemos] = await Promise.all([getCaseStudy(slug), getLiveDemos()]);
  const index = caseStudies.indexOf(project);
  const [previous, next] = [caseStudies[index - 1], caseStudies[index + 1]];

  return (
    <div className="mx-auto max-w-page px-4 py-4 md:py-6">
      <BackToProjects />
      <CaseStudyHeader
        project={project}
        isLive={project.demoUrl !== undefined && liveDemos.includes(project.demoUrl)}
        {...meta}
      />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,744px)_220px] lg:justify-between lg:gap-4">
        <div className="min-w-0 space-y-8">
          <TopContents outline={outline} />
          <article aria-label={project.title} className="space-y-4">
            <Content />
          </article>
          <nav aria-label="Case studies" className="grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
            {previous && <Neighbour project={previous} direction="Previous" />}
            {next && <Neighbour project={next} direction="Next" />}
          </nav>
          <BackToProjects />
        </div>
        {/* As tall as the text, so that the contents can stay in view. */}
        <div className="max-lg:hidden">
          <SideContents outline={outline} />
        </div>
      </div>
    </div>
  );
}
