// Custom minimalist compass dial & arc icon for sg-compass-check (#f5f3ec on #2f5746, #d9a441 accent).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n * 0.5;
  const cy = n * 0.5;
  const ringR = n * 0.31;
  const stroke = n * 0.038;
  const dotR = n * 0.055;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      const distC = Math.hypot(u - cx, v - cy);
      const onRing = Math.abs(distC - ringR) < stroke;
      // Compass needle pointing NE (pass quadrant) and SW tail
      const dNorth = distToSegment(u, v, cx, cy, cx + n * 0.17, cy - n * 0.17);
      const dSouth = distToSegment(u, v, cx, cy, cx - n * 0.15, cy + n * 0.15);
      // Horizontal baseline tick
      const dTick = distToSegment(u, v, cx - n * 0.31, cy, cx - n * 0.23, cy);
      const dTickR = distToSegment(u, v, cx + n * 0.23, cy, cx + n * 0.31, cy);
      const onCenter = distC < dotR;
      const onGold = dNorth < stroke * 0.9 || onCenter;
      const onInk = onRing || dSouth < stroke * 0.8 || dTick < stroke * 0.7 || dTickR < stroke * 0.7;
      const color = onGold ? 0xd9a441 : onInk ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
