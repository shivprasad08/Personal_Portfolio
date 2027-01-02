import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { caseStudies, getCaseStudy } from "@/lib/case-studies";
import { getGitHubData } from "@/lib/github";
import type { SearchIndex } from "@/lib/search-index";

// Made with the site and refreshed like the homepage. In the pages themselves it would slow down everyone who never searches.
export const dynamic = "force-static";
export const revalidate = 21600;

export async function GET() {
  const sections = await Promise.all(
    caseStudies.map(async ({ title, caseStudySlug }) => {
      const { outline } = await getCaseStudy(caseStudySlug);
      return outline.map(({ id, text }) => ({ project: title, heading: text, href: `/work/${caseStudySlug}#${id}` }));
    })
  );
  const { pullRequests } = await getGitHubData();
  const index: SearchIndex = {
    hasOpenSource: pullRequests.external.length > 0,
    projects: projects
      .toSorted((a, b) => a.order - b.order)
      .map(({ title, repo, caseStudySlug }) => ({
        title,
        href: caseStudySlug ? `/work/${caseStudySlug}` : `${profile.links.github}/${repo}`,
      })),
    sections: sections.flat(),
  };
  return Response.json(index);
}
