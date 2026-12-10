// Builds build/icon.ico (16–256 px, PNG-compressed entries) from build/icon.png.
// Needs ffmpeg on PATH. Run after changing the logo:  node scripts/make-icon.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(ROOT, 'build', 'icon.png');
const TARGET = path.join(ROOT, 'build', 'icon.ico');
const SIZES = [16, 24, 32, 48, 64, 128, 256];

const work = mkdtempSync(path.join(tmpdir(), 'stagecue-icon-'));
try {
  const images = SIZES.map((size) => {
    const file = path.join(work, `${size}.png`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', SOURCE, '-vf', `scale=${size}:${size}:flags=lanczos`, file]);
    return { size, data: readFileSync(file) };
  });

  // ICONDIR (6 bytes) + one ICONDIRENTRY (16 bytes) per image, then the PNG data.
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, at); // 0 means 256
    header.writeUInt8(size >= 256 ? 0 : size, at + 1);
    header.writeUInt8(0, at + 2); // no palette
    header.writeUInt8(0, at + 3); // reserved
    header.writeUInt16LE(1, at + 4); // colour planes
    header.writeUInt16LE(32, at + 6); // bits per pixel
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  writeFileSync(TARGET, Buffer.concat([header, ...images.map((i) => i.data)]));
  console.log(`build/icon.ico: ${SIZES.join(', ')} px`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
