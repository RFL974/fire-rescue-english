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

function makeIcon(size, path) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const set = (x, y, color) => {
    const offset = y * (size * 4 + 1) + 1 + x * 4;
    raw[offset] = color[0]; raw[offset + 1] = color[1]; raw[offset + 2] = color[2]; raw[offset + 3] = 255;
  };
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x += 1) {
      let color = [13, 23, 38];
      const nx = x / size;
      const ny = y / size;
      const side = Math.abs(nx - 0.5);
      if (side < 0.24 && ny > 0.21 + side * 0.40 && ny < 0.82 - side * (0.45 + side * 2.8)) color = [255,138,52];
      if (side < 0.19 && ny > 0.264 + side * 0.40 && ny < 0.77 - side * (0.44 + side * 3.2)) color = [29,48,71];
      if (ny > 0.367 && ny < 0.662 && side < 0.05 + (ny - 0.367) * 0.14) color = [241,245,249];
      if (side < 0.013 && ((ny > 0.397 && ny < 0.466) || (ny > 0.491 && ny < 0.56) || (ny > 0.586 && ny < 0.633))) color = [29,48,71];
      if (side > 0.075 && side < 0.114 && ny > 0.482 && ny < 0.513) color = [53,185,160];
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
