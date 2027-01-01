import SectionHeading from "@/components/ui/SectionHeading";

export default function About() {
  return (
    <section id="about" aria-label="About">
      <SectionHeading>About</SectionHeading>
      <div className="space-y-4 text-base text-fg">
        <p>
          I am a Final-year Computer Engineering student at PCCOE, actively seeking full-time AI and software engineering roles.
        </p>
        <p>
          My journey spans building AI-powered systems and full-stack applications, competing in hackathons, and contributing to open source projects. I work across the entire stack — from backend APIs and modern frontends to LLM integrations and RAG pipelines — and I thrive in environments where I can solve complex problems and ship fast.
        </p>
        <p>
          Beyond writing code, I&apos;ve co-authored a deep learning research paper on medical image classification and contributed to open source repositories with merged PRs. Whether working independently on a critical problem or collaborating in a fast-paced hackathon environment, I bring a calm, methodical approach to building impactful solutions.
        </p>
        <p>
          I&apos;m drawn to the intersection of AI and engineering — where cutting-edge models meet production systems. Currently exploring the AI/ML domain and open source. Let&apos;s connect!
        </p>
      </div>
    </section>
  );
}
