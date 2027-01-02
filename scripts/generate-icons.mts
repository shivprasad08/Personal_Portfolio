// Draws the favicon, the apple-touch-icon and the icons of the web app manifest from assets/s-mark.svg.
// Run with: npm run icons

import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const ROOT = new URL("../", import.meta.url);
const mark = await readFile(new URL("assets/s-mark.svg", ROOT), "utf8");

// Phones cut out their own shape: a full square, and for Android the drawing within the middle 80%.
const square = mark.replace('rx="4" ', "");
const maskable = square.replace('viewBox="0 0 20 20"', 'viewBox="-3 -3 26 26"').replace(
  '<rect width="20" height="20"',
  '<rect x="-3" y="-3" width="26" height="26"'
);
if (square === mark || maskable === square) throw new Error("assets/s-mark.svg has changed its shape, adapt this script");

const png = (svg: string, size: number) =>
  sharp(Buffer.from(svg), { density: (72 * size) / 20 }).resize(size, size).png().toBuffer();

/** An .ico file is a short table of contents followed by PNG files. */
async function ico(svg: string, sizes: number[]) {
  const images = await Promise.all(sizes.map((size) => png(svg, size)));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2); // an icon
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((size, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(images[i].length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += images[i].length;
  });
  return Buffer.concat([header, ...images]);
}

await mkdir(new URL("public/icons/", ROOT), { recursive: true });
const files: Record<string, Buffer | string> = {
  "app/favicon.ico": await ico(mark, [16, 32, 48]),
  "app/icon.svg": mark.replace(/<!--[\s\S]*?-->\s*/, ""),
  "app/apple-icon.png": await png(square, 180),
  "public/icons/192.png": await png(mark, 192),
  "public/icons/512.png": await png(mark, 512),
  "public/icons/maskable-512.png": await png(maskable, 512),
};
for (const [path, content] of Object.entries(files)) {
  await writeFile(new URL(path, ROOT), content);
  console.log(`${path} (${content.length} bytes)`);
}
