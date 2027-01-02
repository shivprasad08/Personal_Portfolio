import { profile } from "@/content/profile";
import { caseStudies, findCaseStudy, getCaseStudy } from "@/lib/case-studies";
import { previewImage } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => caseStudies.map(({ caseStudySlug }) => ({ slug: caseStudySlug }));

export async function GET(_: Request, { params }: RouteContext<"/og/[slug]">) {
  const { slug } = await params;
  const { repo, title } = findCaseStudy(slug);
  const { summary } = await getCaseStudy(slug);
  return previewImage({
    path: `${profile.handle} / ${repo}`,
    title,
    subtitle: summary,
    footer: `Case study by ${profile.name}`,
  });
}
