/**
 * Renders the PWA icons from public/icons/icon.svg with Playwright's Chromium.
 * Run after editing the SVG: `node scripts/make-icons.ts`. The PNGs are committed.
 *  - icon-192.png / icon-512.png: purpose "any" (rounded corners, transparent outside)
 *  - icon-maskable-512.png: full-bleed background, die inside the 80% safe zone
 *  - apple-touch-icon.png (180): iOS home screen (iOS adds its own corner mask)
 *  - public/og/card.png (1200×630): social preview (Open Graph / Twitter card)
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

// Social card: the icon beside the title, in the game's own fonts (inlined as data URLs).
const font = (f: string) =>
  `url(data:font/woff2;base64,${readFileSync(new URL(`../public/fonts/${f}`, import.meta.url)).toString('base64')})`;
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<style>
@font-face{font-family:Teko;font-weight:600;src:${font('teko-latin-600-normal.woff2')}}
@font-face{font-family:Inter;font-weight:500;src:${font('inter-latin-500-normal.woff2')}}
html,body{margin:0}
.c{width:1200px;height:630px;box-sizing:border-box;padding:0 90px;display:flex;align-items:center;gap:64px;
 background:radial-gradient(900px 520px at 50% -10%,#1b6b44 0%,#0a3c25 45%,#062a1a 100%);color:#f5f2e9}
.c svg{width:340px;height:340px;flex:none}
h1{font:600 150px/.86 Teko,sans-serif;margin:0;letter-spacing:1px}
h1 span{color:#ff5a6e}
p{font:500 34px/1.35 Inter,sans-serif;color:#b4c8bb;margin:22px 0 0}
</style><div class="c">${svg}<div><h1>Dice<br><span>Cricket</span></h1>
<p>Real squads, real grounds.<br>Quick matches, Tests and tournaments.</p></div></div>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: fileURLToPath(new URL('../public/og/card.png', import.meta.url)) });
console.log('wrote og/card.png');
await browser.close();
