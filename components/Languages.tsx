import LanguageBar from "@/components/LanguageBar";
import Pill from "@/components/ui/Pill";
import SectionHeading from "@/components/ui/SectionHeading";
import type { LanguageShare } from "@/lib/github/types";

/** Languages below this share are added up as "Other". */
const MIN_PERCENT = 1;

interface LanguagesProps {
  languages: LanguageShare[];
  topics: string[];
}

export default function Languages({ languages, topics }: LanguagesProps) {
  const shown: Pick<LanguageShare, "name" | "color" | "percent">[] = languages.filter((l) => l.percent >= MIN_PERCENT);
  const other = 100 - shown.reduce((sum, { percent }) => sum + percent, 0);
  if (other >= 0.1) shown.push({ name: "Other", color: null, percent: other });

  return (
    <section id="languages" aria-label="Languages and topics">
      <SectionHeading>{topics.length > 0 ? "Languages & topics" : "Languages"}</SectionHeading>
      <LanguageBar languages={shown} />
      {topics.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <li key={topic}>
              <Pill>{topic}</Pill>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
