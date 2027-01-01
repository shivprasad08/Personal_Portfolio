import SectionHeading from "@/components/ui/SectionHeading";
import { profile } from "@/content/profile";

export default function About() {
  return (
    <section id="about" aria-label="About">
      <SectionHeading>About</SectionHeading>
      <div className="space-y-4 text-base text-fg">
        {profile.bio.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
