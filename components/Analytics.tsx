import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import ClickEvents from "@/components/ClickEvents";

/** Only on Vercel: its script doesn't exist anywhere else. */
export default function Analytics() {
  if (!process.env.VERCEL) return null;
  return (
    <>
      <VercelAnalytics />
      <ClickEvents />
    </>
  );
}
