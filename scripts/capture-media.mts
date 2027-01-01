// Takes the project screenshots in public/media from the live demos. Run with: npm run capture:media
// Uses the installed Google Chrome. A demo that is unreachable, empty or showing an error is skipped
// with a warning and its old files are kept. Fails only if nothing could be captured.

import { mkdir, writeFile } from "node:fs/promises";
import { type Browser, chromium, type Page } from "playwright";
import sharp from "sharp"; // comes with Next.js

const WIDTH = 1280;
const HEIGHT = 800;
const OUT = new URL("../public/media/", import.meta.url);

interface Target {
  name: string;
  url: string;
  /** Above 1, a smaller window is used and enlarged, so that text stays readable on a card. */
  scale?: number;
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
    name: "briefly",
    url: "https://briefly-three-sigma.vercel.app",
    scale: 1.25,
    // The demo on the landing page, with its sample document. A real chat needs an account and an upload.
    async prepare(page) {
      await page.getByRole("button", { name: /dark/i }).click();
      const demo = page.getByRole("region", { name: /question answered from a PDF/ });
      await demo.evaluate((element) => element.scrollIntoView({ block: "center" }));
      // The second citation appears at the end of the answer.
      await demo.getByRole("button", { name: /^Source 2/ }).waitFor();
      await page.mouse.move(1, 1);
      await page.waitForTimeout(3000);
    },
  },
];

/** Returns whether the screenshot was saved. */
async function capture(browser: Browser, { name, url, scale = 1, prepare }: Target) {
  const context = await browser.newContext({
    viewport: { width: WIDTH / scale, height: HEIGHT / scale },
    deviceScaleFactor: scale,
    colorScheme: "dark",
  });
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
    return true;
  } catch (error) {
    console.warn(`WARNING  skipped ${name}: ${error instanceof Error ? error.message.split("\n")[0] : error}`);
    return false;
  } finally {
    await context.close();
  }
}

const only = process.argv[2];
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const saved = await Promise.all(targets.filter((t) => !only || t.name === only).map((target) => capture(browser, target)));
await browser.close();
if (!saved.some(Boolean)) {
  console.error("Nothing was captured.");
  process.exitCode = 1;
}
