// Takes the project screenshots in public/media from the live demos. Run with: npm run capture:media
// Uses the installed Google Chrome. A screen that is empty, still loading or showing an error is
// never saved: the script reports it, keeps the old files and exits with an error.

import { mkdir, writeFile } from "node:fs/promises";
import { type Browser, chromium, type Page } from "playwright";
import sharp from "sharp"; // comes with Next.js

const WIDTH = 1280;
const HEIGHT = 800;
const OUT = new URL("../public/media/", import.meta.url);

interface Target {
  name: string;
  url: string;
  /** Brings the page to the screen worth showing. Throws if it can't. */
  prepare: (page: Page) => Promise<void>;
}

const targets: Target[] = [
  {
    name: "codegraph",
    url: "https://code-graph-ashy.vercel.app",
    async prepare(page) {
      await page.getByPlaceholder(/owner\/repo/).fill("pallets/click");
      await page.getByRole("button", { name: "Analyze repo" }).click();
      // The free server may have to wake up first.
      await page.getByText(/\d+ files · [\d,]+ nodes/).waitFor({ timeout: 180_000 });
      // Give the graph the whole window, then let its layout settle.
      await page.getByRole("button", { name: /hide file tree/i }).click();
      await page.getByRole("button", { name: /hide inspector/i }).click();
      await page.waitForTimeout(6000);
      await page.getByRole("button", { name: /fit/i }).click();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(2500);
    },
  },
  {
    name: "code-editor",
    url: "https://code-editor-client-eosin.vercel.app",
    async prepare(page) {
      await page.getByPlaceholder("e.g., Alice").fill("Demo");
      await page.getByRole("button", { name: "Create Room" }).click();
      await page.getByRole("button", { name: "Generate Room ID" }).click();
      await page.getByRole("button", { name: "Start Editing" }).click();
      const error = page.getByText("Unable to connect to realtime server");
      if (await error.waitFor({ timeout: 30_000 }).then(() => true, () => false)) {
        throw new Error("the realtime server is down, so no room opens");
      }
      // An empty room isn't worth showing.
      throw new Error("rooms open again: add the steps that type and run some code, then capture");
    },
  },
  // Briefly is missing on purpose: its chat needs an account and an uploaded PDF.
];

async function capture(browser: Browser, { name, url, prepare }: Target) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, colorScheme: "dark" });
  try {
    const page = await context.newPage();
    const response = await page.goto(url);
    if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
    await prepare(page);
    const png = await page.screenshot();

    // Nearly one colour means that nothing was drawn.
    const { entropy } = await sharp(png).stats();
    if (entropy < 0.5) throw new Error(`the screen looks empty (entropy ${entropy.toFixed(2)})`);

    const image = sharp(png);
    await writeFile(new URL(`${name}.webp`, OUT), await image.clone().webp({ quality: 88 }).toBuffer());
    await writeFile(new URL(`${name}.avif`, OUT), await image.clone().avif({ quality: 70 }).toBuffer());
    console.log(`saved    ${name} (entropy ${entropy.toFixed(2)})`);
  } catch (error) {
    console.log(`SKIPPED  ${name}: ${error instanceof Error ? error.message.split("\n")[0] : error}`);
    process.exitCode = 1;
  } finally {
    await context.close();
  }
}

const only = process.argv[2];
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(targets.filter((t) => !only || t.name === only).map((target) => capture(browser, target)));
await browser.close();
