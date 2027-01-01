import { GitCommitIcon } from "@primer/octicons-react";
import SectionHeading from "@/components/ui/SectionHeading";
import TimelineItem from "@/components/ui/TimelineItem";
import { profile } from "@/content/profile";

export default function Experience() {
  return (
    <section id="experience" aria-label="Experience">
      <SectionHeading>Experience</SectionHeading>
      <ol>
        {profile.experience.map(({ company, team, role, location, start, end, summary }) => (
          <TimelineItem key={`${company} ${start}`} icon={GitCommitIcon}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-sm font-semibold text-fg">{role}</h3>
              <span className="font-mono text-xs text-fg-muted">
                {start} – {end}
              </span>
            </div>
            <p className="text-sm text-fg-muted">
              {company} ({team}), {location}
            </p>
            <p className="mt-2 text-sm text-fg">{summary}</p>
          </TimelineItem>
        ))}
      </ol>
    </section>
  );
}
