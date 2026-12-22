// QR code and direct link management for "Weihnachtsgrüße Bio 🧬🎄".
// Kept outside the puzzle flow: this page only prepares the printed Christmas card.

import { PUBLIC_URL, DIRECT_URL } from '../bio-data.mjs';

const ERROR_CORRECTION = 'M';
const QUIET_ZONE_MODULES = 4;
const SVG_CELL_SIZE = 12;
const SVG_MARGIN = SVG_CELL_SIZE * QUIET_ZONE_MODULES;
const FILE_BASE = 'weihnachtsgruesse-bio-qr';

const urlInput = document.querySelector('#qr-url');
const directSpan = document.querySelector('#qr-direct');
const preview = document.querySelector('#qr-preview');
const meta = document.querySelector('#qr-meta');
const copyButton = document.querySelector('#qr-copy');
const copyStatus = document.querySelector('#qr-copy-status');
const svgButton = document.querySelector('#qr-svg');
const downloadStatus = document.querySelector('#qr-download-status');

function buildCode(text) {
  const code = window.qrcode(0, ERROR_CORRECTION);
  code.addData(text);
  code.make();
  return code;
}

function buildSvg(code) {
  return code.createSvgTag({
    cellSize: SVG_CELL_SIZE,
    margin: SVG_MARGIN,
    scalable: false,
    alt: `QR-Code zum Direktlink ${PUBLIC_URL}`,
  });
}

function downloadSvg(code) {
  const blob = new Blob([buildSvg(code)], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${FILE_BASE}.svg`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function init() {
  const code = buildCode(PUBLIC_URL);
  urlInput.value = PUBLIC_URL;
  directSpan.textContent = DIRECT_URL;
  meta.textContent = `Schwarz-weiß · ${preview.naturalWidth || preview.width} × ${preview.naturalHeight || preview.height} Pixel für den Druck · ${code.getModuleCount()} × ${code.getModuleCount()} Module`;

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

  svgButton.addEventListener('click', () => {
    downloadSvg(code);
    downloadStatus.textContent = 'SVG gespeichert – verlustfrei skalierbar für den Druck.';
  });

  if (preview.complete) return;
  preview.addEventListener('load', () => {
    meta.textContent = `Schwarz-weiß · ${preview.naturalWidth} × ${preview.naturalHeight} Pixel für den Druck · ${code.getModuleCount()} × ${code.getModuleCount()} Module`;
  });
}

init();
