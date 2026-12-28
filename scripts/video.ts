import { execFileSync, execSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync } from "node:fs";
import { rm, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

/**
 * Compresses a recording into the home page's video. Unlike the photo, the result is committed:
 * the recording is too big for the repository, and this way neither `yarn build` nor
 * `yarn dev` ever needs ffmpeg, only the person who runs this once.
 *
 * Output: public/video.mp4 (H.264 + AAC, plays in every browser) and public/video-poster.jpg.
 * Usage: yarn video <recording> [size in KB]      e.g. yarn video ~/Videos/me.mp4 700
 */
const OUTPUT = "public/video.mp4";
const POSTER = "public/video-poster.jpg";
const LIMIT_KB = 1500; // оценочный лист
const AUDIO_KBPS = 32; // mono speech stays clear at this rate

const [input, size = "700"] = process.argv.slice(2);
const targetKB = Number(size);
if (!input || !existsSync(input) || !(targetKB > 0 && targetKB <= LIMIT_KB)) {
  console.error(
    `usage: yarn video <recording> [size in KB, up to ${LIMIT_KB}]`,
  );
  process.exit(1);
}

/**
 * The ffmpeg to run: the system's own, or, when there is none, a copy from npm (Windows, macOS
 * and Linux), downloaded once into node_modules. It isn't in package.json on purpose: every
 * `yarn install`, the deploy's too, would download its ~70 MB.
 */
function findFfmpeg(): string {
  // .error is set when the program couldn't be started at all, i.e. it isn't installed
  if (!spawnSync("ffmpeg", ["-version"]).error) return "ffmpeg";
  const dir = resolve("node_modules/.ffmpeg");
  // createRequire: loads a package from another folder; its `path` is this system's binary
  const load = (): string =>
    createRequire(`${dir}/`)("@ffmpeg-installer/ffmpeg").path;
  try {
    return load(); // downloaded by an earlier run
  } catch {
    console.log("ffmpeg not found: downloading a copy (once, ~70 MB)…");
    execSync(
      `npm install --no-save --ignore-scripts --prefix "${dir}" @ffmpeg-installer/ffmpeg`,
      { stdio: ["ignore", "ignore", "inherit"] }, // only errors on the screen
    );
    const path = load();
    chmodSync(path, 0o755); // allowed to run (Linux, macOS); Windows ignores it
    return path;
  }
}
const FFMPEG = findFfmpeg();

/** The recording's length. ffmpeg prints it about any input: "Duration: 00:00:50.02, …". */
function secondsOf(file: string): number {
  // without an output ffmpeg prints the facts (to stderr) and stops
  const facts = spawnSync(FFMPEG, ["-i", file]).stderr.toString();
  const time = facts.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!time) throw new Error(`${file}: not a video ffmpeg can read`);
  const [, hours, minutes, secs] = time.map(Number);
  return hours * 3600 + minutes * 60 + secs;
}
const seconds = secondsOf(input);

// size = bitrate × time, so the time decides how many kilobits each second may take.
// × 8: bytes to bits; × 0.97: room for the mp4 container itself
const totalKbps = (targetKB * 1.024 * 8 * 0.97) / seconds;
const videoKbps = Math.floor(totalKbps - AUDIO_KBPS);
if (videoKbps < 40) {
  console.error(
    `${Math.round(seconds)} s is too long for ${targetKB} KB: make it shorter or allow more KB`,
  );
  process.exit(1);
}

const videoArgs = [
  // the longer side becomes 640 px (never larger than the recording), the other follows
  // (-2: keep the proportions, rounded to an even number, which H.264 needs); 24 frames a second
  ...[
    "-vf",
    "scale='if(gt(iw,ih),min(640,iw),-2)':'if(gt(iw,ih),-2,min(640,ih))',fps=24",
  ],
  ...["-c:v", "libx264", "-preset", "veryslow", "-pix_fmt", "yuv420p"],
  ...["-b:v", `${videoKbps}k`, "-passlogfile", "node_modules/.video-pass"],
];
const ffmpeg = (...args: string[]) =>
  execFileSync(FFMPEG, ["-y", "-v", "error", ...args], { stdio: "inherit" });

// two passes: the first only studies the recording, the second spends the bits where they matter
ffmpeg("-i", input, ...videoArgs, "-pass", "1", "-an", "-f", "null", "-");
ffmpeg(
  ...["-i", input, ...videoArgs, "-pass", "2"],
  ...["-c:a", "aac", "-b:a", `${AUDIO_KBPS}k`, "-ac", "1"],
  ...["-map_metadata", "-1"], // a phone writes the place and time of recording into the file
  ...["-movflags", "+faststart"], // the index goes first, so playing starts before it all loads
  OUTPUT,
);
// the poster: a frame one second in, when you're already looking at the camera
ffmpeg("-ss", "1", "-i", OUTPUT, "-frames:v", "1", "-q:v", "5", POSTER);
await rm("node_modules/.video-pass-0.log", { force: true });
await rm("node_modules/.video-pass-0.log.mbtree", { force: true });

const kb = (await stat(OUTPUT)).size / 1024;
console.log(
  `${OUTPUT}: ${Math.round(kb)} KB, ${Math.round(seconds)} s, ${videoKbps} kbit/s of picture`,
);
if (kb > LIMIT_KB) console.warn(`over the ${LIMIT_KB} KB limit`);
