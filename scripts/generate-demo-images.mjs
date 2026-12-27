// Generates neutral geometric demonstration images in the brand palette.
// These are placeholders, not photographs of Nelson Masjid. Run: node scripts/generate-demo-images.mjs
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "demo");
const W = 1200;
const H = 900;
const GREEN = [23, 63, 53];
const SAGE = [130, 155, 135];
const IVORY = [248, 246, 240];
const GOLD = [197, 164, 109];

const patterns = {
  "gallery-01": (x, y) => {
    const s = 60;
    const px = (x % s) - s / 2;
    const py = (y % s) - s / 2;
    return Math.hypot(px, py) < 9 ? GOLD : GREEN;
  },
  "gallery-02": (x, y) => (Math.floor(Math.hypot(x - W / 2, y - H / 2) / 45) % 2 ? IVORY : SAGE),
  "gallery-03": (x, y) => {
    const t = (x + y) % 120;
    return t < 10 ? GOLD : t < 60 ? GREEN : SAGE;
  },
  "gallery-04": (x, y) => {
    const v = (y + Math.abs((x % 120) - 60)) % 90;
    return v < 30 ? IVORY : v < 60 ? GREEN : SAGE;
  },
  "gallery-05": (x, y) => ((Math.floor(x / 100) + Math.floor(y / 100)) % 2 ? IVORY : GREEN),
  "gallery-06": (x, y) => {
    const wave = y - (H / 2 + 120 * Math.sin(x / 110));
    return Math.abs(Math.floor(wave / 50)) % 2 === 0 ? GREEN : SAGE;
  },
  "gallery-07": (x, y) => {
    const cw = 200;
    const cx = (x % cw) - cw / 2;
    const cy = y % 200;
    const r = Math.hypot(cx, cy - 100);
    if (cy <= 100 && Math.abs(r - 80) < 4) return GOLD;
    return cy <= 100 && r < 80 ? IVORY : GREEN;
  },
  "gallery-08": (x, y) => {
    const a = Math.atan2(y - H / 2, x - W / 2);
    return Math.floor((a + Math.PI) / (Math.PI / 16)) % 2 ? SAGE : GREEN;
  },
};

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([len, typeAndData, crc]);
}

function encodePng(pixelAt) {
  const stride = W * 3 + 1;
  const raw = Buffer.alloc(stride * H);
  for (let y = 0; y < H; y++) {
    raw[y * stride] = 0;
    for (let x = 0; x < W; x++) {
      const [r, g, b] = pixelAt(x, y);
      const o = y * stride + 1 + x * 3;
      raw[o] = r;
      raw[o + 1] = g;
      raw[o + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

mkdirSync(outDir, { recursive: true });
for (const [name, fn] of Object.entries(patterns)) {
  writeFileSync(join(outDir, `${name}.png`), encodePng(fn));
  console.log("wrote public/demo/" + name + ".png");
}
