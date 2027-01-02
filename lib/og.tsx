import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_SIZE } from "@/lib/site";

// Tokens from DESIGN.md, as these images can't use the site's stylesheet.
const CANVAS = "#0d1117";
const BORDER = "#30363d";
const FG = "#e6edf3";
const FG_MUTED = "#8b949e";

const asset = (path: string) => readFile(join(process.cwd(), "assets", path));

interface PreviewProps {
  /** Small line above the title. */
  path?: string;
  title: string;
  subtitle: string;
  /** Under the subtitle. */
  detail?: string;
  footer: string;
}

/** Preview image for shared links. Drawn once, when the site is built. */
export async function previewImage({ path, title, subtitle, detail, footer }: PreviewProps) {
  const [hubotSans, monaSans, mark] = await Promise.all([
    asset("fonts/HubotSans-SemiBold.ttf"),
    asset("fonts/MonaSans-Regular.ttf"),
    asset("s-mark.svg"),
  ]);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 40, background: CANVAS }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: 56,
            border: `1px solid ${BORDER}`,
            borderRadius: 6,
            fontFamily: "Mona Sans",
            fontSize: 32,
            lineHeight: 1.4,
            color: FG_MUTED,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- next/image doesn't work in here */}
            <img width={64} height={64} alt="" src={`data:image/svg+xml;base64,${mark.toString("base64")}`} />
            {path}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
            <div style={{ fontFamily: "Hubot Sans", fontSize: 80, lineHeight: 1.1, letterSpacing: "-0.01em", color: FG }}>
              {title}
            </div>
            <div style={{ marginTop: 16, fontSize: detail ? 40 : 32, color: detail ? FG : FG_MUTED }}>{subtitle}</div>
            {detail && <div style={{ marginTop: 8 }}>{detail}</div>}
          </div>
          <div style={{ display: "flex" }}>{footer}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Hubot Sans", data: hubotSans, weight: 600, style: "normal" },
        { name: "Mona Sans", data: monaSans, weight: 400, style: "normal" },
      ],
    }
  );
}
