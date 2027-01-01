// Writes data/github-snapshot.json, the public data shown when GitHub can't be reached.
// Run with: npm run snapshot:github

import { writeFile } from "node:fs/promises";
import { fetchGitHubData, findMissingProjects } from "../lib/github/fetch.ts";

const FILE = new URL("../data/github-snapshot.json", import.meta.url);

const data = await fetchGitHubData();
const missing = findMissingProjects(data.projectRepos);
if (missing.length > 0) {
  throw new Error(`Not public repositories, check content/projects.ts: ${missing.join(", ")}`);
}

// Keep the long number arrays on one line, so the file stays readable in diffs.
const json = JSON.stringify(data, null, 2).replace(/\[[\d,\s]+\]/g, (list) => list.replace(/\s+/g, ""));
await writeFile(FILE, `${json}\n`);

const { external, externalClosed, own } = data.pullRequests;
const printPullRequests = (title: string, list: typeof external) => {
  console.log(`\n${title} (${list.length}):`);
  for (const pr of list) {
    const size = `+${pr.additions} -${pr.deletions}`;
    console.log(`  ${pr.createdAt.slice(0, 10)}  ${pr.state.padEnd(6)}  ${pr.repo}#${pr.number}  ${size}  ${pr.comments} comments  ${pr.title}`);
  }
};
console.log(`Contributions, last 12 months: ${data.lastYear.total}`);
console.log(`By year: ${data.years.map((y) => `${y.year}: ${y.total}`).join(", ")}`);
printPullRequests("External pull requests", external);
printPullRequests("External, closed and hidden by default", externalClosed);
console.log(`\nOwn pull requests: ${own.length} (${own.filter((pr) => pr.state === "MERGED").length} merged)`);
console.log(`\nTop languages: ${data.languages.slice(0, 8).map((l) => `${l.name} ${l.percent}%`).join(", ")}`);
console.log("\nLatest activity:");
for (const month of data.activity.slice(0, 2)) {
  const commits = month.commits.map((c) => `${c.repo} ${c.count}`);
  const pullRequests = month.pullRequests.map((p) => `${p.repo} ${p.opened} opened, ${p.merged} merged`);
  const repos = month.reposCreated.map((r) => r.repo);
  console.log(`  ${month.month}`);
  console.log(`    commits: ${commits.join(", ") || "none"}`);
  console.log(`    pull requests: ${pullRequests.join("; ") || "none"}`);
  console.log(`    repositories created: ${repos.join(", ") || "none"}`);
}
