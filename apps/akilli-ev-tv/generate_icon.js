const fs = require('fs');
const zlib = require('zlib');

// Create a 512x512 RGBA PNG icon
const width = 512;
const height = 512;
const rawData = Buffer.alloc(height * (1 + width * 4));

// Draw a beautiful rounded badge with house / smart home theme
for (let y = 0; y < height; y++) {
  const rowOffset = y * (1 + width * 4);
  rawData[rowOffset] = 0; // Filter type: None
  for (let x = 0; x < width; x++) {
    const pixelOffset = rowOffset + 1 + x * 4;
    
    // Background gradient (Deep Dark Indigo to Modern Violet)
    const distFromCenter = Math.hypot(x - 256, y - 256);
    let r = 26 + Math.floor((x / width) * 20);
    let g = 30 + Math.floor((y / height) * 25);
    let b = 58 + Math.floor((x / width) * 45);
    let a = 255;

    // Rounded rectangle border mask (radius 90)
    const rx = Math.max(0, Math.abs(x - 256) - (256 - 90));
    const ry = Math.max(0, Math.abs(y - 256) - (256 - 90));
    if (Math.hypot(rx, ry) > 90) {
      a = 0; // Transparent outside
    }

    // Glowing house shape in center
    // Roof triangle: apex at (256, 150), left (160, 260), right (352, 260)
    const inRoof = y >= 150 && y <= 260 && Math.abs(x - 256) <= (y - 150) * 0.95;
    // House body: x between 180 and 332, y between 260 and 360
    const inBody = x >= 180 && x <= 332 && y >= 250 && y <= 360;
    // Door: x between 230 and 282, y between 290 and 360
    const inDoor = x >= 236 && x <= 276 && y >= 300 && y <= 360;

    if (a > 0) {
      if (inRoof || inBody) {
        if (inDoor) {
          r = 20; g = 24; b = 45; // Dark door
        } else {
          // Cyan-Blue glowing house
          r = 56; g = 189; b = 248; // Tailwind sky-400
        }
      }
    }

    rawData[pixelOffset] = r;
    rawData[pixelOffset + 1] = g;
    rawData[pixelOffset + 2] = b;
    rawData[pixelOffset + 3] = a;
  }
}

function crc32(buf) {
  let table = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c;
  }
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
  }
  return (crc ^ (-1)) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const ihdrData = Buffer.alloc(13);
ihdrData.writeUInt32BE(width, 0);
ihdrData.writeUInt32BE(height, 4);
ihdrData[8] = 8; // 8-bit depth
ihdrData[9] = 6; // Color type: RGBA
ihdrData[10] = 0;
ihdrData[11] = 0;
ihdrData[12] = 0;

const ihdr = makeChunk('IHDR', ihdrData);
const compressed = zlib.deflateSync(rawData);
const idat = makeChunk('IDAT', compressed);
const iend = makeChunk('IEND', Buffer.alloc(0));

const png = Buffer.concat([header, ihdr, idat, iend]);
fs.writeFileSync('icon.png', png);
console.log('icon.png generated successfully, size:', png.length);
