"use client";

import { Cpu } from "lucide-react";
import Image from "next/image";

export default function TechStack() {
  const skills = [
    { name: "C++", slug: "cplusplus", color: "00599C" },
    { name: "Python", slug: "Python", color: "3776AB" },
    { name: "JavaScript", slug: "JavaScript", color: "F7DF1E" },
    { name: "TypeScript", slug: "TypeScript", color: "3178C6" },
    { name: "React", slug: "React", color: "61DAFB" },
    { name: "Next.js", slug: "nextjs-icon-svgrepo-com", color: "ffffff" },
    { name: "Node.js", slug: "Node.js", color: "339933" },
    { name: "Express", slug: "express-js", color: "ffffff" },
    { name: "MongoDB", slug: "MongoDB", color: "47A248" },
    { name: "SQL", slug: "MySQL", color: "4479A1" },
    { name: "PostgreSQL", slug: "PostgresSQL", color: "4169E1" },
    { name: "Tailwind CSS", slug: "Tailwind CSS", color: "06B6D4" },
    { name: "Git", slug: "Git", color: "F05032" },
    { name: "Docker", slug: "Docker", color: "2496ED" },
    { name: "AWS", slug: "AWS", color: "FF9900" },
    { name: "LangChain", slug: "Langchain--Streamline-Simple-Icons", color: "13B58E" },
    { name: "RAG", slug: "rag", color: "39d353" }
  ];

  return (
    <section id="tech" aria-label="Tech Stack" className="scroll-mt-24">
      <div className="flex items-center gap-2 mb-8 border-b border-border pb-2">
        <Cpu size={24} className="text-fg" />
        <h2 className="text-lg font-normal text-fg">Tech Stack</h2>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-6">
        {skills.map((skill) => (
          <div
            key={skill.name}
            className="flex flex-col items-center justify-center p-6 bg-surface border border-border rounded-md transition-colors group cursor-default select-none hover:border-fg-subtle"
          >
            <div className="mb-3 flex items-center justify-center w-14 h-14 bg-canvas rounded-md border border-border/50 group-hover:border-fg-subtle transition-colors">
              {skill.slug === "rag" ? (
                <svg viewBox="0 0 24 24" className="w-8 h-8 fill-none stroke-fg transition-colors select-none pointer-events-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2c4.418 0 8 1.12 8 2.5S16.418 7 12 7s-8-1.12-8-2.5S7.582 2 12 2z" />
                  <path d="M4 4.5v5c0 1.38 3.582 2.5 8 2.5s8-1.12 8-2.5v-5" />
                  <path d="M4 9.5v5c0 1.38 3.582 2.5 8 2.5s8-1.12 8-2.5v-5" />
                  <circle cx="12" cy="14" r="2.5" className="fill-canvas" />
                  <line x1="12" y1="9.5" x2="12" y2="11.5" />
                </svg>
              ) : (
                <Image
                  src={`/icons/tech/${skill.slug}.svg`}
                  alt={`${skill.name} icon`}
                  width={32}
                  height={32}
                  unoptimized
                  className={`w-8 h-8 object-contain select-none pointer-events-none ${
                    ["nextjs-icon-svgrepo-com", "express-js", "Langchain--Streamline-Simple-Icons"].includes(skill.slug)
                      ? "invert brightness-200"
                      : ""
                  }`}
                />
              )}
            </div>
            <span className="text-xs font-semibold text-fg-muted group-hover:text-fg transition-colors text-center">
              {skill.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
