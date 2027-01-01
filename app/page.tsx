import About from "@/components/About";
import Certificates from "@/components/Certificates";
import Contact from "@/components/Contact";
import ContributionGraph from "@/components/ContributionGraph";
import OpenSource from "@/components/OpenSource";
import Projects from "@/components/Projects";
import Sidebar from "@/components/Sidebar";
import TechStack from "@/components/TechStack";
import { getGitHubData, getProjects } from "@/lib/github";

// Six hours. Must be a literal, as Next.js reads it without running the code.
export const revalidate = 21600;

export default async function Home() {
  const [projects, { lastYear, years, activity, pullRequests }] = await Promise.all([getProjects(), getGitHubData()]);

  return (
    <div
      id="overview"
      className="mx-auto grid max-w-page gap-8 px-4 py-8 md:grid-cols-[296px_minmax(0,1fr)] md:gap-6"
    >
      <Sidebar />
      <div className="min-w-0 space-y-12">
        <About />
        <Projects projects={projects} />
        <OpenSource pullRequests={pullRequests.external} />
        <ContributionGraph lastYear={lastYear} years={years} activity={activity} />
        <Contact />
        {/* Placeholders until phase 4 */}
        <Certificates />
        <TechStack />
      </div>
    </div>
  );
}
