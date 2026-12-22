/**
 * Global error handling (Phase 6.6): an unexpected error never leaves a blank or
 * frozen page without explanation.
 *  - Any uncaught error or rejected promise shows a small toast with Reload / Dismiss
 *    (at most one at a time; the details still go to the console).
 *  - If the game fails before anything is on screen (a module throws while loading,
 *    or the first render fails), #app shows a recovery panel instead of nothing:
 *    reload, or start fresh — which clears only the tournament in progress and the
 *    live-data cache, never settings or records.
 * main.ts imports ./errors-install first, so the handlers are live before any game
 * module runs.
 */
import { esc } from '../core/dom';
import { LIVE_KEY, TOUR_KEY } from '../core/storage';

/** Browser noise that isn't a game failure. */
const BENIGN = /ResizeObserver loop|Script error\.?$|The play\(\) request was interrupted|AbortError/i;

let shown: HTMLElement | null = null;

export function showErrorToast(msg = 'Something went wrong.'): void {
  if (shown?.isConnected) return;
  const t = document.createElement('div');
  t.className = 'errtoast';
  t.setAttribute('role', 'alert');
  t.innerHTML = `<span>${esc(msg)} Your saved progress is safe.</span><button class="btn red" data-a="reload">Reload</button><button class="lnk" data-a="close" aria-label="Dismiss">✕</button>`;
  t.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('button')?.dataset.a;
    if (a === 'reload') location.reload();
    else if (a === 'close') t.remove();
  });
  document.body.appendChild(t);
  shown = t;
}

function describe(reason: unknown): string {
  if (reason instanceof Error) return reason.message;
  return typeof reason === 'string' ? reason : '';
}

function report(): void {
  const app = document.querySelector('#app');
  if (app && !app.childElementCount) showBootFail(app);
  else showErrorToast();
}

export function installErrorHandlers(): void {
  window.addEventListener('error', (e) => {
    if (BENIGN.test(e.message || '')) return;
    report();
  });
  window.addEventListener('unhandledrejection', (e) => {
    if (BENIGN.test(describe(e.reason)) || (e.reason as any)?.name === 'AbortError') return;
    report();
  });
}

function showBootFail(app: Element): void {
  app.innerHTML = `<div class="panel bootfail" role="alert"><h2>The game couldn't start</h2>
<p class="muted">Something in this browser's saved game data may be damaged. Reloading often fixes it. If not, start fresh: this clears the tournament in progress and cached live data, but keeps your settings and records.</p>
<p><button class="btn red" data-a="reload">Reload</button> <button class="btn" data-a="fresh">Start fresh</button></p></div>`;
  app.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('button')?.dataset.a;
    if (a === 'fresh') {
      try {
        localStorage.removeItem(TOUR_KEY);
        localStorage.removeItem(LIVE_KEY);
      } catch {
        /* storage unavailable: a reload is all we can do */
      }
    }
    if (a) location.reload();
  });
}

/** Runs the first render; if it throws, shows the recovery panel rather than a blank page. */
export function safeBoot(run: () => void): void {
  try {
    run();
  } catch (err) {
    console.error(err);
    const app = document.querySelector('#app');
    if (app) showBootFail(app);
  }
}
