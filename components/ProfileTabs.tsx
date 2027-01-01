"use client";

import { useEffect, useState } from "react";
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
  const tabs = [
    { name: "Overview", id: "overview", Icon: BookIcon },
    { name: "Projects", id: "projects", Icon: RepoIcon, count: projectCount },
    { name: "Activity", id: "activity", Icon: PulseIcon, count: contributionCount },
  ];

  // The tabs stay on screen on phones, so the marked one has to follow the page.
  useEffect(() => {
    const update = () => {
      const reached = ["activity", "projects"].find(
        (id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= REACHED_PX
      );
      setCurrent(reached ?? "overview");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <nav
      aria-label="Profile sections"
      className="sticky top-16 z-30 -mx-4 border-b border-border bg-canvas px-4 md:static md:mx-0 md:px-0"
    >
      <ul className="flex sm:gap-2">
        {tabs.map(({ name, id, Icon, count }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={current === id ? "location" : undefined}
              className={`flex items-center gap-2 border-b-2 px-2 py-3 text-sm text-fg transition-colors hover:bg-surface-hover ${
                current === id ? "border-accent" : "border-transparent"
              }`}
            >
              <Icon size={16} className="hidden text-fg-muted sm:block" />
              {name}
              {count !== undefined && <Counter>{count}</Counter>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
