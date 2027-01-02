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
  /** Day of the last change worth telling readers about, as "2027-01-02". Kept by hand; not shown if left out. */
  updated?: string;
  outline: string;
  minutes: number;
}

export type CaseStudyProject = Project & { caseStudySlug: string };

/** Projects with a case study, in the order of the homepage. */
export const caseStudies = projects
  .filter((project): project is CaseStudyProject => project.caseStudySlug !== undefined)
  .sort((a, b) => a.order - b.order);

/** Only for slugs from `caseStudies`; routes with other ones are a 404. */
export const findCaseStudy = (slug: string) => caseStudies.find(({ caseStudySlug }) => caseStudySlug === slug)!;

export async function getCaseStudy(slug: string) {
  const { default: Content, outline, ...rest }: CaseStudyModule = await import(`@/content/case-studies/${slug}.mdx`);
  return { ...rest, Content, outline: JSON.parse(outline) as Heading[] };
}
