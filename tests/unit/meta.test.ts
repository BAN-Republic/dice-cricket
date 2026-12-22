// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const meta = (attr: string, key: string) =>
  html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];

describe('page metadata (SEO, social, PWA)', () => {
  it('has a title and a description, and no Claude-runtime meta', () => {
    expect(html).toMatch(/<title>Dice Cricket Champions<\/title>/);
    expect(meta('name', 'description')?.length).toBeGreaterThan(80);
    expect(html).not.toContain('claude:search');
  });

  it('has Open Graph / Twitter tags whose image exists', () => {
    for (const k of ['og:title', 'og:description', 'og:image', 'og:type'])
      expect(meta('property', k), k).toBeTruthy();
    expect(meta('name', 'twitter:card')).toBe('summary_large_image');
    const img = meta('property', 'og:image')!;
    expect(img.startsWith('https://dicecricketplay.com/')).toBe(true);
    expect(existsSync(new URL('public' + new URL(img).pathname, root))).toBe(true);
    expect(meta('property', 'og:url')).toBe('https://dicecricketplay.com/');
    expect(html).toContain('<link rel="canonical" href="https://dicecricketplay.com/">');
  });

  it('links a manifest whose icons all exist, and sets theme-color', () => {
    const man = JSON.parse(readFileSync(new URL('public/manifest.webmanifest', root), 'utf8'));
    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest">');
    expect(meta('name', 'theme-color')).toBe(man.theme_color);
    expect(man.icons.map((i: any) => i.purpose)).toContain('maskable');
    for (const i of man.icons)
      expect(existsSync(new URL('public' + i.src, root)), i.src).toBe(true);
  });

  it('robots.txt allows the game and keeps crawlers off the API', () => {
    const robots = readFileSync(new URL('public/robots.txt', root), 'utf8');
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).toMatch(/^Disallow: \/api\/$/m);
  });
});
