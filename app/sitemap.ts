import { MetadataRoute } from "next";
import { caseStudies, caseStudyDate } from "@/lib/case-studies";

const BASE_URL = "https://shivprasadmahind.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...caseStudies.map(({ caseStudySlug }) => ({
      url: `${BASE_URL}/work/${caseStudySlug}`,
      lastModified: caseStudyDate(caseStudySlug),
      priority: 0.8,
    })),
  ];
}
