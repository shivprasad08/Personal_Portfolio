import type { Metadata } from "next";
import PongCanvas from "@/components/PongCanvas";
import Link from "@/components/ui/Link";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-page px-4 py-16">
      <h1 className="text-2xl font-semibold text-fg">This page doesn&apos;t exist.</h1>
      <p className="mt-2 mb-8 text-base">
        <Link href="/">Go to the homepage</Link>
      </p>
      <PongCanvas />
    </div>
  );
}
