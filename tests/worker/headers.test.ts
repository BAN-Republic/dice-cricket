import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SECURITY_HEADERS, secure } from '../../worker/headers';

/** Parse a Cloudflare `_headers` file into { pattern: { header: value } }. */
function parseHeadersFile(src: string) {
  const rules: Record<string, Record<string, string>> = {};
  let cur: Record<string, string> | null = null;
  for (const line of src.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) rules[line.trim()] = cur = {};
    else if (cur) {
      const i = line.indexOf(':');
      cur[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return rules;
}

describe('security headers', () => {
  it('public/_headers sends the same headers as the Worker for every static file', () => {
    const rules = parseHeadersFile(
      readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8'),
    );
    expect(rules['/*']).toEqual(SECURITY_HEADERS);
    expect(rules['/assets/*']['Cache-Control']).toContain('immutable');
    for (const line of readFileSync(
      new URL('../../public/_headers', import.meta.url),
      'utf8',
    ).split('\n'))
      expect(line.length).toBeLessThanOrEqual(2000); // Cloudflare's per-line limit
  });

  it('vercel.json sends the same headers as the Worker (the site is hosted on Vercel)', () => {
    const v = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
    const rule = (src: string) =>
      Object.fromEntries(
        v.headers.find((r: any) => r.source === src).headers.map((h: any) => [h.key, h.value]),
      );
    expect(rule('/(.*)')).toEqual(SECURITY_HEADERS);
    expect(rule('/assets/(.*)')['Cache-Control']).toContain('immutable');
    expect(rule('/fonts/(.*)')['Cache-Control']).toContain('immutable');
    expect(rule('/sw.js')['Cache-Control']).toBe('no-cache');
    expect(v.outputDirectory).toBe('dist');
  });

  it('CSP allows only what the game needs', () => {
    const csp = SECURITY_HEADERS['Content-Security-Policy'];
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toMatch(/script-src[^;]*unsafe/);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain('https://api.open-meteo.com');
  });

  it('the only third-party origins are Open-Meteo (fonts are self-hosted)', () => {
    const csp = SECURITY_HEADERS['Content-Security-Policy'];
    const origins = csp.match(/https:\/\/[^\s;]+/g) ?? [];
    expect(new Set(origins)).toEqual(
      new Set(['https://geocoding-api.open-meteo.com', 'https://api.open-meteo.com']),
    );
    expect(csp).toContain("font-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toMatch(/unsafe-eval/);
  });

  it('sends the transport and privacy headers', () => {
    expect(SECURITY_HEADERS['Strict-Transport-Security']).toMatch(/max-age=\d{8,}/);
    expect(SECURITY_HEADERS['X-Content-Type-Options']).toBe('nosniff');
    expect(SECURITY_HEADERS['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(SECURITY_HEADERS['Permissions-Policy']).toContain('camera=()');
  });

  it('index.html works under script-src self: no inline scripts or on* handlers', () => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
    for (const tag of html.match(/<script\b[^>]*>/g) ?? []) expect(tag).toMatch(/\ssrc=/);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    expect(html).not.toMatch(/https:\/\/fonts\.(googleapis|gstatic)\.com/);
  });

  it('secure() copies the response and adds headers', async () => {
    const res = secure(new Response('hi', { status: 201, headers: { 'X-A': '1' } }), {
      'X-B': '2',
    });
    expect(res.status).toBe(201);
    expect(await res.text()).toBe('hi');
    expect(res.headers.get('X-A')).toBe('1');
    expect(res.headers.get('X-B')).toBe('2');
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
  });
});
