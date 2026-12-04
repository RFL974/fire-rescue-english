import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const table = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = table[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}

function insideRoundedRect(x, y, size, radius) {
  const cx = x < radius ? radius : x > size - radius ? size - radius : x;
  const cy = y < radius ? radius : y > size - radius ? size - radius : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2;
}

function makeIcon(size, path) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const set = (x, y, color) => {
    const offset = y * (size * 4 + 1) + 1 + x * 4;
    raw[offset] = color[0]; raw[offset + 1] = color[1]; raw[offset + 2] = color[2]; raw[offset + 3] = 255;
  };
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x += 1) {
      let color = insideRoundedRect(x, y, size - 1, size * 0.21) ? [7, 26, 43] : [0, 0, 0];
      const nx = x / size;
      const ny = y / size;
      const shieldTop = 0.14 + Math.abs(nx - 0.5) * 0.36;
      const shieldBottom = 0.87 - Math.abs(nx - 0.5) * 0.72;
      if (nx > 0.22 && nx < 0.78 && ny > shieldTop && ny < shieldBottom) color = [255, 107, 34];
      const innerTop = 0.21 + Math.abs(nx - 0.5) * 0.27;
      const innerBottom = 0.78 - Math.abs(nx - 0.5) * 0.53;
      if (nx > 0.3 && nx < 0.7 && ny > innerTop && ny < innerBottom) color = [12, 41, 64];
      if (nx > 0.39 && nx < 0.47 && ny > 0.31 && ny < 0.69) color = [245, 248, 250];
      if (nx > 0.39 && nx < 0.62 && ny > 0.31 && ny < 0.39) color = [245, 248, 250];
      if (nx > 0.39 && nx < 0.58 && ny > 0.47 && ny < 0.55) color = [245, 248, 250];
      if (nx > 0.55 && nx < 0.66 && ny > 0.62 && ny < 0.7) color = [98, 212, 232];
      set(x, y, color);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4);
  header[8] = 8; header[9] = 6;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0))
  ]);
  writeFileSync(path, png);
}

makeIcon(192, new URL("../assets/icon-192.png", import.meta.url));
makeIcon(512, new URL("../assets/icon-512.png", import.meta.url));
