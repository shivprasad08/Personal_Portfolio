import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { caseStudies, getCaseStudy } from "@/lib/case-studies";
import type { SearchIndex } from "@/lib/search-index";

// A file made with the site. In the pages themselves it would slow down everyone who never searches.
export const dynamic = "force-static";

export async function GET() {
  const sections = await Promise.all(
    caseStudies.map(async ({ title, caseStudySlug }) => {
      const { outline } = await getCaseStudy(caseStudySlug);
      return outline.map(({ id, text }) => ({ project: title, heading: text, href: `/work/${caseStudySlug}#${id}` }));
    })
  );
  const index: SearchIndex = {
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
