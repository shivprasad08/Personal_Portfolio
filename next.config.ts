import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const CASE_STUDIES = "content/case-studies";

/**
 * When each case study was last committed, as { "mini-redis": "2027-01-02T..." }. Files without a known date are
 * left out: new ones, and those not changed within a shallow clone, whose oldest commit seems to add everything.
 */
function getCaseStudyDates() {
  const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
  try {
    const isShallow = git("rev-parse", "--is-shallow-repository") === "true";
    const oldest = isShallow ? git("rev-list", "--max-parents=0", "HEAD").split("\n") : [];
    return Object.fromEntries(
      readdirSync(CASE_STUDIES).flatMap((file) => {
        const [commit, date] = git("log", "-1", "--format=%H %cI", "--", `${CASE_STUDIES}/${file}`).split(" ");
        return date && !oldest.includes(commit) ? [[file.replace(".mdx", ""), date]] : [];
      })
    );
  } catch {
    return {}; // no git here
  }
}

const nextConfig: NextConfig = {
  // Fixed at build time, as the running server on Vercel can't look into public/ or git.
  env: {
    MEDIA_FILES: readdirSync("public/media").join(","),
    CASE_STUDY_DATES: JSON.stringify(getCaseStudyDates()),
  },
  images: {
    dangerouslyAllowSVG: true,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "github.com" },
      { protocol: "https", hostname: "cdn.simpleicons.org" },
      { protocol: "https", hostname: "media-exp1.licdn.com" },
      { protocol: "https", hostname: "media.licdn.com" },
    ],
  },
  compress: true,
  poweredByHeader: false,
};

// Turbopack needs plugins by name, here the path of the file.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm", resolve("lib/mdx/remark-case-study.mjs")] },
});

export default withMDX(nextConfig);
