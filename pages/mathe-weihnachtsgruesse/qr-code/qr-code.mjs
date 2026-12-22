// QR code and direct link management for the Mathe-Weihnachtsgrüße.
// Kept outside the puzzle flow: this page only prepares the printed Christmas card.

import { PUBLIC_URL, DIRECT_URL } from '../mathe-data.mjs';

const ERROR_CORRECTION = 'M';
const QUIET_ZONE_MODULES = 4;
const PNG_MODULE_PIXELS = 40;
const SVG_CELL_SIZE = 12;
const SVG_MARGIN = SVG_CELL_SIZE * QUIET_ZONE_MODULES;
const FILE_BASE = 'mathe-weihnachtsgruesse-qr';

const urlInput = document.querySelector('#qr-url');
const directSpan = document.querySelector('#qr-direct');
const preview = document.querySelector('#qr-preview');
const meta = document.querySelector('#qr-meta');
const copyButton = document.querySelector('#qr-copy');
const copyStatus = document.querySelector('#qr-copy-status');
const pngButton = document.querySelector('#qr-png');
const svgButton = document.querySelector('#qr-svg');
const downloadStatus = document.querySelector('#qr-download-status');

const qr = buildCode(PUBLIC_URL);

function buildCode(text) {
  const code = window.qrcode(0, ERROR_CORRECTION);
  code.addData(text);
  code.make();
  return code;
}

function drawToCanvas(code, canvas) {
  const modules = code.getModuleCount();
  const size = (modules + QUIET_ZONE_MODULES * 2) * PNG_MODULE_PIXELS;
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, size, size);
  context.fillStyle = '#000000';
  for (let row = 0; row < modules; row += 1) {
    for (let col = 0; col < modules; col += 1) {
      if (code.isDark(row, col)) {
        context.fillRect(
          (col + QUIET_ZONE_MODULES) * PNG_MODULE_PIXELS,
          (row + QUIET_ZONE_MODULES) * PNG_MODULE_PIXELS,
          PNG_MODULE_PIXELS,
          PNG_MODULE_PIXELS,
        );
      }
    }
  }
  return size;
}

function buildSvg(code) {
  return code.createSvgTag({
    cellSize: SVG_CELL_SIZE,
    margin: SVG_MARGIN,
    scalable: false,
    alt: `QR-Code zum Direktlink ${PUBLIC_URL}`,
  });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
}

function init() {
  urlInput.value = PUBLIC_URL;
  directSpan.textContent = DIRECT_URL;

  const size = drawToCanvas(qr, preview);
  meta.textContent = `Schwarz-weiß · ${size} × ${size} Pixel für den Druck · ${qr.getModuleCount()} × ${qr.getModuleCount()} Module`;

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_URL);
      copyStatus.textContent = 'Direktlink kopiert.';
    } catch {
      urlInput.focus();
      urlInput.select();
      copyStatus.textContent = 'Link ist markiert – bitte mit Strg/Cmd + C kopieren.';
    }
  });

  pngButton.addEventListener('click', () => {
    try {
      downloadDataUrl(preview.toDataURL('image/png'), `${FILE_BASE}.png`);
      downloadStatus.textContent = `PNG mit ${preview.width} × ${preview.height} Pixeln gespeichert.`;
    } catch {
      downloadStatus.textContent = 'Der PNG-Export wurde vom Browser blockiert. Bitte erneut versuchen.';
    }
  });

  svgButton.addEventListener('click', () => {
    const svg = buildSvg(qr);
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${FILE_BASE}.svg`);
    downloadStatus.textContent = 'SVG gespeichert – verlustfrei skalierbar für den Druck.';
  });
}

init();
