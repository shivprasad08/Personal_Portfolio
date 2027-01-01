import About from "@/components/About";
import Certificates from "@/components/Certificates";
import Contact from "@/components/Contact";
import ContributionGraph from "@/components/ContributionGraph";
import Projects from "@/components/Projects";
import Sidebar from "@/components/Sidebar";
import TechStack from "@/components/TechStack";

export default function Home() {
  return (
    <div
      id="overview"
      className="mx-auto grid max-w-page gap-8 px-4 py-8 md:grid-cols-[296px_minmax(0,1fr)] md:gap-6"
    >
      <Sidebar />
      <div className="min-w-0 space-y-12">
        <About />
        <Projects />
        <ContributionGraph />
        <Contact />
        {/* Placeholders until phase 4 */}
        <Certificates />
        <TechStack />
      </div>
    </div>
  );
}
