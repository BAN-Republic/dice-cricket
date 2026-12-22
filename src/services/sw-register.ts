/**
 * Registers the service worker (Phase 6.4) in production builds only: during
 * `vite dev` there is no /sw.js, and caching would get in the way of hot reload.
 * Failure is harmless — the game simply isn't available offline.
 */
export function registerSW(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const go = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
