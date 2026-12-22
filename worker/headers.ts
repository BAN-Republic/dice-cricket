/**
 * Security headers for every response: the Worker adds them to what it serves, and
 * public/_headers (checked against this file by a test) adds them to static assets that
 * Cloudflare serves without running the Worker.
 *
 * CSP notes:
 * - script-src 'self': all JS is bundled; the game sets handlers in JS, never in attributes.
 * - style-src 'unsafe-inline': the HTML-string UI uses style="" attributes everywhere.
 * - Google Fonts are allowed until fonts are self-hosted (Phase 6.2), then removed.
 * - connect-src: same origin (/api) and Open-Meteo (live weather, called from the browser).
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self' https://geocoding-api.open-meteo.com https://api.open-meteo.com",
  "media-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy': CSP,
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

/** A copy of `res` with the security headers set (responses from fetch are immutable). */
export function secure(res: Response, extra: Record<string, string> = {}): Response {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries({ ...SECURITY_HEADERS, ...extra })) out.headers.set(k, v);
  return out;
}
