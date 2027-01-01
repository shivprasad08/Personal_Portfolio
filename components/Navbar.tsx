"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ThreeBarsIcon, XIcon } from "@primer/octicons-react";

const NAV_LINKS = [
  { name: "Overview", href: "/#overview" },
  { name: "Projects", href: "/#projects" },
  { name: "Activity", href: "/#activity" },
  { name: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header ref={headerRef} className="sticky top-0 z-40 h-16 border-b border-border bg-surface">
      <nav aria-label="Main" className="mx-auto flex h-full max-w-page items-center justify-between px-4">
        <Link href="/" aria-label="Shivprasad Mahind, home" className="text-lg font-semibold text-fg">
          S.
        </Link>

        <ul className="hidden items-center gap-6 text-sm md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.name}>
              <Link href={link.href} className="py-2 text-fg transition-colors hover:text-accent">
                {link.name}
              </Link>
            </li>
          ))}
        </ul>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-md text-fg transition-colors hover:bg-surface-hover md:hidden"
        >
          {open ? <XIcon size={16} /> : <ThreeBarsIcon size={16} />}
        </button>

        <ul
          id="mobile-menu"
          hidden={!open}
          className="absolute inset-x-0 top-full border-y border-border bg-surface px-4 py-2 md:hidden"
        >
          {NAV_LINKS.map((link) => (
            <li key={link.name} className="border-b border-border-muted last:border-b-0">
              <Link href={link.href} onClick={() => setOpen(false)} className="block py-3 text-sm text-fg">
                {link.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
