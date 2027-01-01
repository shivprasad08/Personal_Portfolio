import type { ComponentType } from "react";
import { type Project, projects } from "@/content/projects";

export interface Heading {
  id: string;
  text: string;
  depth: number;
}

/** What a file in content/case-studies exports. The last two come from lib/mdx/remark-case-study.mjs. */
interface CaseStudyModule {
  default: ComponentType;
  /** One line under the title, and the page's description. */
  summary: string;
  /** What it is built with, as the repositories have no GitHub topics. */
  topics: string[];
  outline: string;
  minutes: number;
}

export type CaseStudyProject = Project & { caseStudySlug: string };

/** Projects with a case study, in the order of the homepage. */
export const caseStudies = projects
  .filter((project): project is CaseStudyProject => project.caseStudySlug !== undefined)
  .sort((a, b) => a.order - b.order);

/** When each page was last committed; see next.config.ts. */
const dates: Record<string, string> = JSON.parse(process.env.CASE_STUDY_DATES ?? "{}");

export const caseStudyDate = (slug: string): string | undefined => dates[slug];

export async function getCaseStudy(slug: string) {
  const { default: Content, outline, ...rest }: CaseStudyModule = await import(`@/content/case-studies/${slug}.mdx`);
  return { ...rest, Content, outline: JSON.parse(outline) as Heading[], updatedAt: caseStudyDate(slug) };
}
