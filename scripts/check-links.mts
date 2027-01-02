// Checks that every URL in the content files and the case studies works. Links to source code must point at lines that
// exist, and quoted code must be the same as in the repository. Run with: npm run check:links
// Only web addresses and files in public/ are checked; nothing else from the content is sent.

import { access, readdir, readFile } from "node:fs/promises";
import { certificates } from "../data/certificates.ts";
import { profile } from "../content/profile.ts";
import { projects } from "../content/projects.ts";

const TIMEOUT_MS = 20_000;
/** GitHub answers 429 to more. */
const PARALLEL = 8;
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

/** A place in a repository, as "owner/repo/commit/path#L1-L2", with the code that should be there. */
interface Source {
  place: string;
  code?: string;
}
const sources: Source[] = [];

const STUDIES = new URL("../content/case-studies/", import.meta.url);
for (const name of await readdir(STUDIES)) {
  const text = await readFile(new URL(name, STUDIES), "utf8");
  const [, repo, commit] = text.match(/repo: "([^"]+)", commit: "([0-9a-f]{40})"/) ?? [];
  if (!repo) throw new Error(`${name} has no source`);
  const repoUrl = `${profile.links.github}/${repo}`;
  const repoPath = new URL(repoUrl).pathname.slice(1);
  for (const [, kind, target] of text.matchAll(/\]\((src|pr|commit):([^)]+)\)/g)) {
    if (kind === "src") sources.push({ place: `${repoPath}/${commit}/${target}` });
    else urls.add(`${repoUrl}/${kind === "pr" ? "pull" : "commit"}/${target}`);
  }
  for (const [, file, code] of text.matchAll(/```\w+ file=(\S+)[^\n]*\n([\s\S]*?)```/g)) {
    sources.push({ place: `${repoPath}/${commit}/${file}`, code: code.replaceAll("\r", "").trimEnd() });
  }
  for (const [url] of text.matchAll(/https:\/\/[^\s)"]+/g)) {
    const place = url.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/(.+)$/);
    if (place) sources.push({ place: `${place[1]}/${place[2]}` });
    else urls.add(url);
  }
}

const rawFiles = new Map<string, Promise<Response>>();

/** SQL is quoted without the Python strings it stands in, and nothing is as indented as in the repository. */
const bare = (code: string) => code.replace(/^\s*"?\s*|"?\s*$/gm, "").replaceAll(/\n\s*/g, "\n");

async function checkSource({ place, code }: Source) {
  const [path, hash] = place.split("#");
  const broken = (why: string) => ({ ok: false, text: `BROKEN   ${why}  ${place}` });
  try {
    const request = rawFiles.get(path) ?? fetch(`https://raw.githubusercontent.com/${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    rawFiles.set(path, request);
    const res = (await request).clone();
    if (res.status === 404 && !hash) {
      // Folders have no raw file.
      const [owner, repo, ...rest] = path.split("/");
      return checkUrl(`https://github.com/${owner}/${repo}/tree/${rest.join("/")}`);
    }
    if (!res.ok) return broken(`${res.status}`);
    const lines = (await res.text()).replaceAll("\r", "").split("\n");
    const [from, to = from] = (hash?.match(/^L(\d+)(?:-L(\d+))?$/)?.slice(1) ?? []).filter(Boolean).map(Number);
    if (to > lines.length) return broken("no such line");
    if (code !== undefined && bare(lines.slice(from - 1, to).join("\n")) !== bare(code)) return broken("different code");
    return { ok: true, text: `ok       ${code === undefined ? "lines" : "code "} ${place}` };
  } catch (error) {
    return broken(error instanceof Error ? error.message : String(error));
  }
}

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

const checks = [
  ...[...urls].map((url) => () => checkUrl(url)),
  ...sources.map((source) => () => checkSource(source)),
  ...[...files].map((file) => () => checkFile(file)),
];
const results: { ok: boolean; text: string }[] = [];
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    for (let check = checks.shift(); check; check = checks.shift()) results.push(await check());
  })
);
for (const { text } of results) console.log(text);

const broken = results.filter((result) => !result.ok).length;
console.log(`\n${results.length} links checked, ${broken} broken`);
if (broken > 0) process.exitCode = 1;
