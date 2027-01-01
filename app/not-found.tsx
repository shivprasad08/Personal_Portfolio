import type { Metadata } from "next";
import Link from "next/link";
import PongCanvas from "@/components/PongCanvas";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-16">
      <div className="relative h-80 overflow-hidden rounded-md border border-border">
        <PongCanvas />
      </div>
      <h1 className="mt-8 text-xl font-semibold text-fg">Page not found</h1>
      <p className="mt-2 text-base text-fg-muted">
        This page doesn&apos;t exist, or it has moved.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex rounded-md bg-success-emphasis px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-success-emphasis/90"
      >
        Go to homepage
      </Link>
    </section>
  );
}
