#!/usr/bin/env node
(async () => {
  await import('./verify-village-browser.mjs');
})().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
