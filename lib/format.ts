import { TIME_ZONE } from "@/content/github";

// Fixed locale and time zone, so every render gives the same text.
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: TIME_ZONE.name });

/** An ISO time as, for example, "Dec 30, 2026". */
export const formatDate = (time: string) => dateFormat.format(new Date(time));
