import type { ReactNode } from "react";
import Home from "@/components/Home";
import HomePending from "@/components/HomePending";

export default function WorkLayout({ children }: { children: ReactNode }) {
  return <HomePending skeleton={<Home isSkeleton />}>{children}</HomePending>;
}
