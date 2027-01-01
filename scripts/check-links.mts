// Checks that every URL in the content files works. Run with: npm run check:links
// Only web addresses and files in public/ are checked; nothing else from the content is sent.

import { access } from "node:fs/promises";
import { certificates } from "../data/certificates.ts";
import { profile } from "../content/profile.ts";
import { projects } from "../content/projects.ts";

const TIMEOUT_MS = 20_000;
/** These sites refuse automated requests, so these answers say nothing about the link. */
const BLOCKS_BOTS = new Set(["www.linkedin.com"]);
const BLOCKED_STATUSES = new Set([403, 429, 999]);

function findStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  // A replacement image may be missing; the site then shows the original.
  return Object.entries(value).flatMap(([key, entry]) => (key === "replacement" ? [] : findStrings(entry)));
}

const strings = findStrings([profile, projects, certificates]);
const urls = new Set([
  ...strings.flatMap((text) => text.match(/https?:\/\/[^\s"')]+/g) ?? []),
  ...projects.flatMap(({ repo, keyPullRequests = [] }) => [
    `${profile.links.github}/${repo}`,
    ...keyPullRequests.map(({ number }) => `${profile.links.github}/${repo}/pull/${number}`),
  ]),
]);
const files = new Set(strings.filter((text) => /^\/[^/]/.test(text)));

async function checkUrl(url: string) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    await res.body?.cancel();
    if (res.status === 200) return { ok: true, text: `ok       200  ${url}` };
    if (BLOCKS_BOTS.has(new URL(url).hostname) && BLOCKED_STATUSES.has(res.status)) {
      return { ok: true, text: `skipped  ${res.status}  ${url} (blocks automated checks, open it yourself)` };
    }
    return { ok: false, text: `BROKEN   ${res.status}  ${url}` };
  } catch (error) {
    return { ok: false, text: `BROKEN   ${error instanceof Error ? error.message : error}  ${url}` };
  }
}

async function checkFile(path: string) {
  const exists = await access(new URL(`../public${encodeURI(path)}`, import.meta.url)).then(
    () => true,
    () => false
  );
  return { ok: exists, text: `${exists ? "ok       file" : "BROKEN   file"} ${path}` };
}

const results = await Promise.all([...[...urls].map(checkUrl), ...[...files].map(checkFile)]);
for (const { text } of results) console.log(text);

const broken = results.filter((result) => !result.ok).length;
console.log(`\n${results.length} links checked, ${broken} broken`);
if (broken > 0) process.exitCode = 1;
