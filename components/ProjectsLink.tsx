"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Jumps to the pinned projects. Next's link ignores a second click on the same hash, a plain anchor doesn't. */
export default function ProjectsLink({ className, children }: { className: string; children: ReactNode }) {
  if (usePathname() === "/") {
    return (
      <a href="#projects" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href="/#projects" className={className}>
      {children}
    </Link>
  );
}
