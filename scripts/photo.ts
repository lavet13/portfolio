import { readdir, rm, writeFile } from "node:fs/promises";
import sharp from "sharp";

/**
 * Turns the photo into the three portrait JPEGs the masters portal asks for (оценочный лист:
 * 360×480 up to 50 KB, 180×240 up to 10 KB, 90×120 up to 5 KB).
 * Source: src/content/photo.jpg / .jpeg / .png / .webp / .avif, any size.
 * Output: public/photo_360x480.jpg, public/photo_180x240.jpg, public/photo_90x120.jpg,
 * generated on every build and not committed.
 *
 * Usage: node scripts/photo.ts
 */
const SOURCE_DIR = "src/content";

/** Each size with its limit in KB; the file names come from the size. */
const SIZES = [
  { width: 360, height: 480, maxKB: 50 },
  { width: 180, height: 240, maxKB: 10 },
  { width: 90, height: 120, maxKB: 5 },
];

const outputOf = ({ width, height }: { width: number; height: number }) =>
  `public/photo_${width}x${height}.jpg`;

const source = (await readdir(SOURCE_DIR)).find((name) =>
  /^photo\.(jpe?g|png|webp|avif)$/i.test(name),
);

// public/photo.webp came from the earlier square version of this script: never served again
await rm("public/photo.webp", { force: true });

// The template branch has no photo: remove stale ones from an earlier build, and go on
if (!source) {
  for (const size of SIZES) await rm(outputOf(size), { force: true });
  console.log(`no ${SOURCE_DIR}/photo.* found: skipping the photo`);
  process.exit(0);
}

for (const size of SIZES) {
  // the crop is the same for every size: upright by EXIF (phone photos), 3:4, around the
  // most eye-catching region (usually the face)
  const resized = await sharp(`${SOURCE_DIR}/${source}`)
    .rotate()
    .resize(size.width, size.height, { fit: "cover", position: "attention" })
    .toBuffer();

  // the best quality that still fits the limit: start high, step down by 5
  let quality = 90;
  let jpeg = await encode(resized, quality);
  while (jpeg.length > size.maxKB * 1024 && quality > 30) {
    quality -= 5;
    jpeg = await encode(resized, quality);
  }
  if (jpeg.length > size.maxKB * 1024) {
    throw new Error(
      `${outputOf(size)}: still over ${size.maxKB} KB at quality ${quality}`,
    );
  }

  await writeFile(outputOf(size), jpeg);
  console.log(
    `${outputOf(size)}: ${(jpeg.length / 1024).toFixed(1)} KB of ${size.maxKB} (quality ${quality})`,
  );
}

/** JPEG at the given quality; mozjpeg packs the same picture into fewer bytes. */
function encode(image: Buffer, quality: number) {
  return sharp(image).jpeg({ quality, mozjpeg: true }).toBuffer();
}
