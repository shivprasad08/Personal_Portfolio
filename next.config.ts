import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fixed at build time, as the running server on Vercel can't look into public/.
  env: {
    MEDIA_FILES: readdirSync("public/media").join(","),
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
};

// Turbopack needs plugins by name, here the path of the file.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm", resolve("lib/mdx/remark-case-study.mjs")] },
});

export default withMDX(nextConfig);
