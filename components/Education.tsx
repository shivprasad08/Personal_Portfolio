import { MortarBoardIcon } from "@primer/octicons-react";
import Certifications from "@/components/Certifications";
import SectionHeading from "@/components/ui/SectionHeading";
import TimelineItem from "@/components/ui/TimelineItem";
import { profile } from "@/content/profile";

export default function Education() {
  const { institution, shortName, degree, end, cgpa } = profile.education;

  return (
    <section id="education" aria-label="Education">
      <SectionHeading>Education</SectionHeading>
      <ol>
        <TimelineItem icon={MortarBoardIcon}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="text-sm font-semibold text-fg">{degree}</h3>
            <span className="text-xs text-fg-muted">{end}</span>
          </div>
          <p className="text-sm text-fg-muted">
            {institution} ({shortName})
          </p>
          <p className="mt-2 text-sm text-fg">CGPA {cgpa}</p>
        </TimelineItem>
      </ol>
      <Certifications />
    </section>
  );
}
