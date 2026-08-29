import fs from 'node:fs';
import path from 'node:path';
import { kageDewaReplacements } from './kage-dewa-content.mjs';

const root = path.resolve(import.meta.dirname, '..');
const sourceHtml = path.join(
  root,
  'node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages/kage.html'
);
const sourceAssets = path.join(
  root,
  'node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages/secret-pathways-assets'
);
const outputHtml = path.join(root, 'public/landing-pages/kage.html');
const outputAssets = path.join(root, 'public/landing-pages/secret-pathways-assets');

function copyAssets() {
  fs.mkdirSync(path.dirname(outputAssets), { recursive: true });
  fs.cpSync(sourceAssets, outputAssets, { recursive: true });
}

function applyReplacements(html) {
  let next = html;
  for (const [from, to] of kageDewaReplacements) {
    if (!next.includes(from)) {
      console.warn(`Warning: replacement source not found (${from.slice(0, 60)}…)`);
      continue;
    }
    next = next.replace(from, to);
  }
  return next;
}

function buildKageDewa() {
  if (!fs.existsSync(sourceHtml)) {
    throw new Error(`Missing Kage source HTML at ${sourceHtml}`);
  }
  if (!fs.existsSync(sourceAssets)) {
    throw new Error(`Missing secret-pathways assets at ${sourceAssets}`);
  }

  copyAssets();

  let html = fs.readFileSync(sourceHtml, 'utf8');
  html = applyReplacements(html);

  fs.mkdirSync(path.dirname(outputHtml), { recursive: true });
  fs.writeFileSync(outputHtml, html);

  const sizeKb = (html.length / 1024).toFixed(0);
  console.log(`Wrote ${outputHtml} (${sizeKb} KB)`);
  console.log(`Copied assets to ${outputAssets}`);
}

buildKageDewa();
