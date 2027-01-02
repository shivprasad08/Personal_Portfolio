import type { Metadata } from "next";
import { HomePosition } from "@/components/case-study/ReturnToProjects";
import Home from "@/components/Home";

// Six hours. Must be a literal, as Next.js reads it without running the code.
export const revalidate = 21600;

// Not in the layout, where it would also be the address of pages that don't exist.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <HomePosition />
      <Home />
    </>
  );
}
