"use client";

import { useEffect, useRef, useState } from "react";
import { BookIcon, PulseIcon, RepoIcon } from "@primer/octicons-react";
import Counter from "@/components/ui/Counter";

/** A section counts as reached once it is this close to the top: below the header and tabs. */
const REACHED_PX = 140;

interface ProfileTabsProps {
  projectCount: number;
  contributionCount: number;
}

/** Tabs in the style of a GitHub profile. They are plain anchors: every section is on this page. */
export default function ProfileTabs({ projectCount, contributionCount }: ProfileTabsProps) {
  const [current, setCurrent] = useState("overview");
  const list = useRef<HTMLUListElement>(null);
  /** Position of the underline. Until it is measured, the current tab draws its own. */
  const [line, setLine] = useState<{ x: number; width: number } | null>(null);
  const tabs = [
    { name: "Overview", id: "overview", Icon: BookIcon },
    { name: "Projects", id: "projects", Icon: RepoIcon, count: projectCount },
    { name: "Activity", id: "activity", Icon: PulseIcon, count: contributionCount },
  ];

  // The tabs stay on screen on phones, so the marked one has to follow the page.
  useEffect(() => {
    const update = () => {
      const box = (id: string) => document.getElementById(id)?.getBoundingClientRect();
      const [projects, activity] = [box("projects"), box("activity")];
      if (activity && activity.top <= REACHED_PX) setCurrent("activity");
      // Experience and the other sections after the projects belong to the overview again.
      else if (projects && projects.top <= REACHED_PX && projects.bottom > REACHED_PX) setCurrent("projects");
      else setCurrent("overview");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Follows the current tab, also when a tab changes size. The observer runs once at the start.
  useEffect(() => {
    const items = [...list.current!.querySelectorAll("li")];
    const observer = new ResizeObserver(() => {
      const item = items.find((li) => li.querySelector("[aria-current]"));
      if (item) setLine({ x: item.offsetLeft, width: item.offsetWidth });
    });
    for (const item of items) observer.observe(item);
    return () => observer.disconnect();
  }, [current]);

  return (
    <nav
      aria-label="Profile sections"
      className="sticky top-16 z-30 -mx-4 border-b border-border bg-canvas px-4 md:static md:mx-0 md:px-0"
    >
      <ul ref={list} className="relative flex sm:gap-2">
        {tabs.map(({ name, id, Icon, count }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={current === id ? "location" : undefined}
              className={`flex items-center gap-2 border-b-2 px-2 py-3 text-sm text-fg transition-colors hover:bg-surface-hover ${
                current === id && !line ? "border-accent" : "border-transparent"
              }`}
            >
              <Icon size={16} className="hidden text-fg-muted sm:block" />
              {name}
              {count !== undefined && <Counter>{count}</Counter>}
            </a>
          </li>
        ))}
        {line && (
          <li
            aria-hidden
            className="absolute bottom-0 left-0 h-[2px] w-px origin-left bg-accent transition-transform duration-200"
            style={{ transform: `translateX(${line.x}px) scaleX(${line.width})` }}
          />
        )}
      </ul>
    </nav>
  );
}
