import LanguageDot from "@/components/ui/LanguageDot";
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
      <div aria-hidden className="flex h-2 gap-[2px] overflow-hidden rounded-pill">
        {shown.map(({ name, color, percent }) => (
          <span
            key={name}
            className="bg-fg-subtle"
            style={{ width: `${percent}%`, backgroundColor: color ?? undefined }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg">
        {shown.map((language) => (
          <li key={language.name} className="flex items-center gap-1">
            <LanguageDot language={language} />
            <span className="font-mono text-fg-muted">{language.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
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
