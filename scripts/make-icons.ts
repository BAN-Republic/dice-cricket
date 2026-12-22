/**
 * Renders the PWA icons from public/icons/icon.svg with Playwright's Chromium.
 * Run after editing the SVG: `node scripts/make-icons.ts`. The PNGs are committed.
 *  - icon-192.png / icon-512.png: purpose "any" (rounded corners, transparent outside)
 *  - icon-maskable-512.png: full-bleed background, die inside the 80% safe zone
 *  - apple-touch-icon.png (180): iOS home screen (iOS adds its own corner mask)
 */
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = new URL('../public/icons/', import.meta.url);
const svg = readFileSync(new URL('icon.svg', dir), 'utf8');
// Full-bleed variant: square background, die scaled down around the centre.
const full = svg
  .replace('rx="112" fill="url(#bg)"', 'fill="url(#bg)"')
  .replace(
    '<g transform="rotate(-10 256 262)">',
    '<g transform="translate(256 256) scale(.78) translate(-256 -262) rotate(-10 256 262)">',
  );

const browser = await chromium.launch();
const page = await browser.newPage();
async function render(src: string, size: number, out: string) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${src}`,
  );
  await page.screenshot({ path: fileURLToPath(new URL(out, dir)), omitBackground: true });
  console.log('wrote', out);
}
await render(svg, 192, 'icon-192.png');
await render(svg, 512, 'icon-512.png');
await render(full, 512, 'icon-maskable-512.png');
await render(full, 180, 'apple-touch-icon.png');
await browser.close();
