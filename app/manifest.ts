import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

const CANVAS = "#0d1117";

/** The icons come from `npm run icons`. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} | ${profile.headline}`,
    short_name: profile.name.split(" ")[0],
    description: profile.bio,
    start_url: "/",
    display: "browser",
    background_color: CANVAS,
    theme_color: CANVAS,
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
