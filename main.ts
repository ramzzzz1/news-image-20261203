// news-image-20261203 entrypoint: the broadsheet image is pre-rendered and held in
// this repository as entry.png; this program copies it to the output directory and
// checks it against the competition gate limits (at most 1 MiB, at most 1024x1024)
// before finishing, so a local run fails loudly instead of submitting a bad file.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const SRC = new URL("./entry.png", import.meta.url);

const bytes = readFileSync(SRC);
const size = statSync(SRC).size;
if (size > 1048576) throw new Error(`entry.png is ${size} bytes, over the 1 MiB cap`);

// A PNG starts with an 8-byte signature; its IHDR chunk then carries the width and
// the height as big-endian uint32 values at byte offsets 16 and 20.
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!PNG_SIG.every((b, i) => bytes[i] === b)) throw new Error("entry.png is not a PNG");
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
}

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SRC, join(OUT_DIR, "entry.png"));
console.log(`entry.png: ${width}x${height}, ${size} bytes`);
