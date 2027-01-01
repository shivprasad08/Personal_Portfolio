import { BookIcon, PulseIcon, RepoIcon } from "@primer/octicons-react";
import Counter from "@/components/ui/Counter";

interface ProfileTabsProps {
  projectCount: number;
  contributionCount: number;
}

/** Tabs in the style of a GitHub profile. They are plain anchors: every section is on this page. */
export default function ProfileTabs({ projectCount, contributionCount }: ProfileTabsProps) {
  const tabs = [
    { name: "Overview", href: "#overview", Icon: BookIcon },
    { name: "Projects", href: "#projects", Icon: RepoIcon, count: projectCount },
    { name: "Activity", href: "#activity", Icon: PulseIcon, count: contributionCount },
  ];

  return (
    <nav aria-label="Profile sections" className="border-b border-border">
      <ul className="flex sm:gap-2">
        {tabs.map(({ name, href, Icon, count }, i) => (
          <li key={name}>
            <a
              href={href}
              className={`flex items-center gap-2 border-b-2 px-2 py-3 text-sm text-fg transition-colors hover:bg-surface-hover ${
                i === 0 ? "border-accent font-semibold" : "border-transparent"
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
