import type { MetadataRoute } from "next";
import { caseStudies, getCaseStudy } from "@/lib/case-studies";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await Promise.all(
    caseStudies.map(async ({ caseStudySlug }) => ({
      url: `${SITE_URL}/work/${caseStudySlug}`,
      lastModified: (await getCaseStudy(caseStudySlug)).updated,
    }))
  );
  // The homepage changes every few hours, but only by numbers. New case studies are what counts.
  const newest = pages.flatMap(({ lastModified }) => lastModified ?? []).sort().at(-1);
  return [{ url: SITE_URL, lastModified: newest }, ...pages];
}
