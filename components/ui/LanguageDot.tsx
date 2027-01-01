import type { Language } from "@/lib/github/types";

/** Coloured dot with the language's name. */
export default function LanguageDot({ language: { name, color } }: { language: Language }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <span
        className="h-3 w-3 rounded-pill border border-border bg-fg-subtle"
        style={{ backgroundColor: color ?? undefined }}
      />
      {name}
    </span>
  );
}
