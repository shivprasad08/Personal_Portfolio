import { profile } from "@/content/profile";
import { caseStudies } from "@/lib/case-studies";
import { previewImage } from "@/lib/og";

export const dynamic = "force-static";

/** The first ones fit on one line. */
const SHOWN_PROJECTS = 3;

export const GET = () =>
  previewImage({
    title: profile.name,
    subtitle: profile.headline,
    detail: caseStudies
      .slice(0, SHOWN_PROJECTS)
      .map(({ title }) => title)
      .join(" · "),
    footer: profile.links.github.replace("https://", ""),
  });
