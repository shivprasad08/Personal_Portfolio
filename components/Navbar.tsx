"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "About", href: "/#about" },
    { name: "Projects", href: "/#projects" },
    { name: "Certificates", href: "/#certificates" },
    { name: "Contact", href: "/#contact" },
  ];

  return (
    <nav aria-label="Main" className="sticky top-0 z-50 bg-canvas border-b border-border">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-semibold text-lg tracking-tight">
              S<span className="text-fg-muted">.</span>
            </Link>
            <div className="flex items-center gap-2 text-xs text-fg-muted bg-surface-hover px-2 py-1 rounded-pill border border-border">
              <span className="w-2 h-2 rounded-pill bg-success"></span>
              Available for work
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center">
            <ul className="flex items-center gap-6 text-sm font-normal">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-fg hover:text-accent transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-fg cursor-pointer"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              suppressHydrationWarning
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-border absolute top-16 left-0 w-full">
          <ul className="flex flex-col py-4 px-4">
            {navLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="block py-3 text-sm font-normal text-fg border-b border-border last:border-0"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
