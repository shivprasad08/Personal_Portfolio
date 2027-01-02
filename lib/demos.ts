import "server-only";

import { unstable_cache } from "next/cache";
import { projects } from "@/content/projects";

const SIX_HOURS = 21_600;
const TIMEOUT_MS = 15_000;

const urls = projects.flatMap((project) => project.demoUrl ?? []);

async function isLive(url: string) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    await res.body?.cancel();
    return res.status === 200;
  } catch {
    return false;
  }
}

// Every build asks again. After that the check is repeated together with the GitHub data.
const buildKey = process.env.NEXT_PHASE === "phase-production-build" ? [`${Date.now()}`] : [];

/** The demo URLs that answered with 200 when last checked. */
export const getLiveDemos = unstable_cache(
  async () => {
    const live = await Promise.all(urls.map(isLive));
    return urls.filter((_, i) => live[i]);
  },
  ["live-demos", ...urls, ...buildKey],
  { revalidate: SIX_HOURS }
);
