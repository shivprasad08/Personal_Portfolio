import { MetadataRoute } from "next";
import { caseStudies, getCaseStudy } from "@/lib/case-studies";

const BASE_URL = "https://shivprasadmahind.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...(await Promise.all(
      caseStudies.map(async ({ caseStudySlug }) => ({
        url: `${BASE_URL}/work/${caseStudySlug}`,
        lastModified: (await getCaseStudy(caseStudySlug)).updated,
        priority: 0.8,
      }))
    )),
  ];
}
