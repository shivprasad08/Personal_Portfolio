import { track } from "@vercel/analytics";

export type CopySource = "sidebar" | "contact" | "bottom-bar" | "palette";
export type RaftAction = "play" | "write" | "kill" | "restart" | "reset";

/** Events counted when a link is clicked. Project names only, never personal data. */
interface ClickEvents {
  resume_download: { source: "nav" | "sidebar" | "bottom-bar" | "palette" | "shortcut" };
  demo_click: { project: string };
  case_study_open: { project: string };
  repo_click: { project: string };
}

/** Attributes that make a link count its clicks. Works in server components; see components/Analytics.tsx. */
export const trackClick = <Name extends keyof ClickEvents>(name: Name, data: ClickEvents[Name]) => ({
  "data-event": name,
  "data-event-props": JSON.stringify(data),
});

export const trackCopy = (source: CopySource) => track("email_copy", { source });

/** Counts each kind of action once per session. */
export function trackRaft(action: RaftAction) {
  const key = `raft_interact:${action}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    return; // storage is blocked, so "once" can't be kept
  }
  track("raft_interact", { action });
}
