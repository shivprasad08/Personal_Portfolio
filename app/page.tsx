import { HomePosition } from "@/components/case-study/ReturnToProjects";
import Contact from "@/components/Contact";
import ContributionActivity from "@/components/ContributionActivity";
import ContributionGraph from "@/components/ContributionGraph";
import Education from "@/components/Education";
import Experience from "@/components/Experience";
import Languages from "@/components/Languages";
import OpenSource from "@/components/OpenSource";
import ProfileTabs from "@/components/ProfileTabs";
import Projects from "@/components/Projects";
import Readme from "@/components/Readme";
import Sidebar from "@/components/Sidebar";
import Stats from "@/components/Stats";
import { getLiveDemos } from "@/lib/demos";
import { getGitHubData, getProjects } from "@/lib/github";

// Six hours. Must be a literal, as Next.js reads it without running the code.
export const revalidate = 21600;

export default async function Home() {
  const [allProjects, liveDemos, github] = await Promise.all([getProjects(), getLiveDemos(), getGitHubData()]);
  const { latestCommit, lastYear, years, languages, activity, pullRequests } = github;
  const projects = allProjects.map((project) => ({
    ...project,
    isLive: project.demoUrl !== undefined && liveDemos.includes(project.demoUrl),
  }));
  const stats = [
    { value: lastYear.total, label: "contributions in the last year" },
    ...projects.flatMap((project) => project.stat ?? []),
    { value: pullRequests.external.length, label: "open-source pull requests" },
    { value: liveDemos.length, label: liveDemos.length === 1 ? "live demo" : "live demos" },
  ];
  const topics = [...new Set(projects.flatMap((project) => project.github.topics))];

  return (
    <div
      id="overview"
      className="mx-auto grid max-w-page gap-8 px-4 py-8 md:grid-cols-[296px_minmax(0,1fr)] md:gap-6"
    >
      <HomePosition />
      <Sidebar latestCommit={latestCommit} />
      <div className="min-w-0 space-y-8 md:space-y-12">
        {/* Not grouped with the README: the tabs stay on screen only as long as their parent does. */}
        <ProfileTabs projectCount={projects.length} contributionCount={lastYear.total} />
        <div className="-mt-2 space-y-4 md:-mt-6">
          <div className="enter [--enter-order:1]">
            <Readme />
          </div>
          <div className="enter [--enter-order:2]">
            <Stats items={stats} />
          </div>
        </div>
        <Projects projects={projects} />
        <Experience />
        <Education />
        <OpenSource pullRequests={pullRequests.external} />
        <Languages languages={languages} topics={topics} />
        <ContributionGraph lastYear={lastYear} years={years} />
        <ContributionActivity months={activity} />
        <Contact />
      </div>
    </div>
  );
}
