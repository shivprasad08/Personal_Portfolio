"use client";

import { useState } from "react";
import LanguageDot from "@/components/ui/LanguageDot";
import type { LanguageShare } from "@/lib/github/types";

/** Bar and legend. Pointing at a language in one highlights it in both. */
export default function LanguageBar({ languages }: { languages: Pick<LanguageShare, "name" | "color" | "percent">[] }) {
  const [active, setActive] = useState<string | null>(null);
  const hoverProps = (name: string) => ({
    onPointerEnter: () => setActive(name),
    onPointerLeave: () => setActive(null),
  });
  const dim = (name: string) => (active !== null && active !== name ? "opacity-40" : "");

  return (
    <>
      <div aria-hidden className="flex gap-[2px]">
        {languages.map(({ name, color, percent }) => (
          // Taller than the visible bar, so that it is easier to point at.
          <span key={name} className="group py-1" style={{ width: `${percent}%` }} {...hoverProps(name)}>
            <span
              className={`block h-2 bg-fg-subtle group-first:rounded-l-pill group-last:rounded-r-pill ${dim(name)}`}
              style={{ backgroundColor: color ?? undefined }}
            />
          </span>
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg">
        {languages.map((language) => (
          <li
            key={language.name}
            className={`flex items-center gap-1 ${dim(language.name)}`}
            {...hoverProps(language.name)}
          >
            <LanguageDot language={language} />
            <span className="text-fg-muted">{language.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}
