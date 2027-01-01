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
import { getGitHubData, getProjects } from "@/lib/github";

// Six hours. Must be a literal, as Next.js reads it without running the code.
export const revalidate = 21600;

export default async function Home() {
  const [projects, { lastYear, years, languages, activity, pullRequests }] = await Promise.all([
    getProjects(),
    getGitHubData(),
  ]);
  const topics = [...new Set(projects.flatMap((project) => project.github.topics))];

  return (
    <div
      id="overview"
      className="mx-auto grid max-w-page gap-8 px-4 py-8 md:grid-cols-[296px_minmax(0,1fr)] md:gap-6"
    >
      <Sidebar />
      <div className="min-w-0 space-y-12">
        <div className="space-y-6">
          <ProfileTabs projectCount={projects.length} contributionCount={lastYear.total} />
          <Readme />
        </div>
        <Experience />
        <Education />
        <Projects projects={projects} />
        <Languages languages={languages} topics={topics} />
        <ContributionGraph lastYear={lastYear} years={years} />
        <OpenSource pullRequests={pullRequests.external} />
        <ContributionActivity months={activity} />
        <Contact />
      </div>
    </div>
  );
}
