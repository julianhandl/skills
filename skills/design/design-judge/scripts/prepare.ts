/**
 * Prepares images for the design judges, like the design judge tool does with sharp:
 * - <name>.jpg        original, long edge ≤ 1568 px (what contrast, details, rams and the report see)
 * - <name>.squint.jpg 600 px long edge, Gaussian blur sigma 2.5 (squint judge: hierarchy without readable text)
 * - <name>.grey.jpg   gamma-corrected greyscale (greyscale judge)
 * Transparent areas become white. With --chunk, tall images (full-page screenshots) are cut into segments of that height first.
 *
 * Usage: bun prepare.ts --out <dir> [--chunk <px>] [--max-chunks <n>] <image>...
 * Prints a JSON manifest: [{ name, width, height, original, squint, grey }].
 */
import { mkdirSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";

const MAX_EDGE = 1568;
const SQUINT = { maxEdgePx: 600, blurSigma: 2.5 };

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: "string" }, chunk: { type: "string" }, "max-chunks": { type: "string", default: "4" } },
});
if (!values.out || positionals.length === 0) {
  console.error("Usage: bun prepare.ts --out <dir> [--chunk <px>] [--max-chunks <n>] <image>...");
  process.exit(1);
}
const out = resolve(values.out);
const chunk = values.chunk ? Number(values.chunk) : undefined;
const maxChunks = Number(values["max-chunks"]);
mkdirSync(out, { recursive: true });

const manifest = [];
for (const file of positionals) {
  // rotate() applies EXIF orientation; flatten() keeps transparent areas white instead of JPEG black.
  const full = await sharp(file).rotate().flatten({ background: "#ffffff" }).png().toBuffer();
  const { width = 0, height = 0 } = await sharp(full).metadata();
  const stem = basename(file, extname(file));

  for (const [index, slice] of slices(height).entries()) {
    const name = slice.height === height ? stem : `${stem}-${String(index + 1).padStart(2, "0")}`;
    const part = await sharp(full).extract({ left: 0, top: slice.top, width, height: slice.height }).toBuffer();
    const paths = { original: join(out, `${name}.jpg`), squint: join(out, `${name}.squint.jpg`), grey: join(out, `${name}.grey.jpg`) };

    await sharp(part).resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 85 }).toFile(paths.original);
    await sharp(part)
      .resize(SQUINT.maxEdgePx, SQUINT.maxEdgePx, { fit: "inside", withoutEnlargement: true })
      .blur(SQUINT.blurSigma)
      .jpeg({ quality: 80 })
      .toFile(paths.squint);
    // gamma() before greyscale(): sRGB is not linear, without it mid tones come out too dark.
    await sharp(part).resize(MAX_EDGE, MAX_EDGE, { fit: "inside", withoutEnlargement: true }).gamma().greyscale().jpeg({ quality: 85 }).toFile(paths.grey);

    manifest.push({ name, width, height: slice.height, ...paths });
  }
}
console.log(JSON.stringify(manifest, null, 2));

/** Segments of `chunk` px from the top, at most `maxChunks`; a remainder shorter than a third of a chunk joins the segment before it. */
function slices(height: number): { top: number; height: number }[] {
  if (!chunk || height <= chunk * 1.5) return [{ top: 0, height }];
  const result: { top: number; height: number }[] = [];
  for (let top = 0; top < height && result.length < maxChunks; top += chunk) {
    const rest = Math.min(chunk, height - top);
    const last = result.at(-1);
    if (rest < chunk / 3 && last) last.height += rest;
    else result.push({ top, height: rest });
  }
  return result;
}
