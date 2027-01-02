import { HomePosition } from "@/components/case-study/ReturnToProjects";
import Home from "@/components/Home";

// Six hours. Must be a literal, as Next.js reads it without running the code.
export const revalidate = 21600;

export default function HomePage() {
  return (
    <>
      <HomePosition />
      <Home />
    </>
  );
}
