// Builds the print-ready QR code PNG for "Weihnachtsgrüße Bio 🧬🎄".
// Deterministic, offline, black on white with a 4-module quiet zone.
// Usage: node scripts/generate-weihnachtsgruesse-bio-qr.mjs

import { createRequire } from 'node:module';
import { deflateSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PUBLIC_URL } from '../pages/weihnachtsgruesse-bio/bio-data.mjs';

const require = createRequire(import.meta.url);
const qrcode = require('../pages/assets/qrcode-generator.min.js');

export const QR_ERROR_CORRECTION = 'M';
export const QR_QUIET_ZONE_MODULES = 4;
export const QR_MODULE_PIXELS = 40;
export const QR_PNG_PATH = 'pages/weihnachtsgruesse-bio/qr-code/weihnachtsgruesse-bio-qr.png';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

export function qrCodeFor(text = PUBLIC_URL) {
  const code = qrcode(0, QR_ERROR_CORRECTION);
  code.addData(text);
  code.make();
  return code;
}

export function buildQrPng(text = PUBLIC_URL) {
  const code = qrCodeFor(text);
  const modules = code.getModuleCount();
  const size = (modules + QR_QUIET_ZONE_MODULES * 2) * QR_MODULE_PIXELS;
  const rowBytes = 1 + size * 3;
  const raw = Buffer.alloc(rowBytes * size);
  const scanline = Buffer.alloc(rowBytes);
  scanline[0] = 0; // filter type: none

  for (let moduleRow = 0; moduleRow < size; moduleRow += 1) {
    const row = Math.floor(moduleRow / QR_MODULE_PIXELS) - QR_QUIET_ZONE_MODULES;
    if (row >= 0 && row < modules) {
      for (let x = 0; x < size; x += 1) {
        const col = Math.floor(x / QR_MODULE_PIXELS) - QR_QUIET_ZONE_MODULES;
        const dark = col >= 0 && col < modules && code.isDark(row, col);
        const value = dark ? 0 : 255;
        const offset = 1 + x * 3;
        scanline[offset] = value;
        scanline[offset + 1] = value;
        scanline[offset + 2] = value;
      }
    } else {
      scanline.fill(255, 1);
    }
    scanline.copy(raw, moduleRow * rowBytes);
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8; // bit depth
  header[9] = 2; // colour type: truecolour (RGB)
  header[10] = 0; // compression
  header[11] = 0; // filter
  header[12] = 0; // interlace

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

export function qrPngInfo(text = PUBLIC_URL) {
  const code = qrCodeFor(text);
  const modules = code.getModuleCount();
  return {
    modules,
    size: (modules + QR_QUIET_ZONE_MODULES * 2) * QR_MODULE_PIXELS,
    bytes: buildQrPng(text).length,
  };
}

const entry = process.argv[1] ? fileURLToPath(import.meta.url) === process.argv[1] : false;
if (entry) {
  const png = buildQrPng();
  await writeFile(new URL(`../${QR_PNG_PATH}`, import.meta.url), png);
  const info = qrPngInfo();
  console.log(`QR-Code für ${PUBLIC_URL}`);
  console.log(`${QR_PNG_PATH}: ${info.size} × ${info.size} px, ${info.modules} × ${info.modules} Module, ${png.length} Bytes`);
}
