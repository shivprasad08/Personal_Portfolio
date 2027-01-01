import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const runtime = "edge";

/** Preview image for shared links. Colours are the tokens from DESIGN.md. */
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: "80px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0d1117",
          color: "#e6edf3",
        }}
      >
        <div style={{ fontSize: "72px" }}>{profile.name}</div>
        <div style={{ marginTop: "8px", fontSize: "36px", color: "#8b949e" }}>{profile.headline}</div>
        <div style={{ marginTop: "32px", fontSize: "28px", lineHeight: 1.5 }}>{profile.bio}</div>
        <div style={{ display: "flex", alignItems: "center", marginTop: "48px", fontSize: "24px" }}>
          <div style={{ width: "16px", height: "16px", marginRight: "16px", borderRadius: "50%", background: "#3fb950" }} />
          {profile.status}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
