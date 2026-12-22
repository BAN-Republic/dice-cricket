/**
 * The modal overlay (#ov / #md): ov(html) opens it, closeOv() closes it.
 *
 * Accessibility (Phase 5.4): #md is a dialog (role="dialog", aria-modal) labelled by its
 * first heading; the page behind is inert while it's open; Tab stays inside it; Escape
 * presses the modal's own dismiss button when it has one (modals that need a choice,
 * such as the toss or the innings break, ignore Escape, and so does everything while the
 * DRS prompt is up); focus goes back to where it was when the modal closes.
 */
import { $ } from '../core/dom';

/** Buttons Escape may press: each closes its modal without changing the match. */
const DISMISS = [
  '#cclose', // scorecard, player card: Close
  '#setok', // settings: Done
  '#sk0', // skip ahead: Cancel
  '#lst', // leave match?: Keep playing
  '#cn', // reset records?: Cancel
  '#qn', // quit tournament?: Keep playing
  '#ok', // simulated result: OK
  '#osgo', // over summary: Next over
];
const TITLE_ID = 'mdh';
const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

let opener: HTMLElement | null = null;

const md = () => $('#md') as HTMLElement;
const isOpen = () => !!$('#ov')?.classList.contains('on');

function setInert(on: boolean) {
  document.querySelectorAll<HTMLElement>('body > header, body > main').forEach((el) => {
    el.inert = on;
  });
}

function label(d: HTMLElement) {
  const h = d.querySelector<HTMLElement>('h1,h2,h3');
  if (h) {
    if (!h.id) h.id = TITLE_ID;
    d.setAttribute('aria-labelledby', h.id);
    d.removeAttribute('aria-label');
  } else {
    d.removeAttribute('aria-labelledby');
    d.setAttribute('aria-label', 'Dialog');
  }
}

function ov(h: string, wide?: boolean) {
  const d = md();
  if (!isOpen()) opener = document.activeElement as HTMLElement | null;
  d.className = 'modal' + (wide ? ' wide' : '');
  d.innerHTML = h;
  label(d);
  $('#ov').classList.add('on');
  setInert(true);
  const f = d.querySelector<HTMLElement>('button');
  (f || d).focus({ preventScroll: true });
}

function closeOv() {
  const wasOpen = isOpen();
  $('#ov').classList.remove('on');
  setInert(false);
  if (!wasOpen) return;
  const back = opener;
  opener = null;
  if (back && back.isConnected && back !== document.body) back.focus({ preventScroll: true });
}

/** Escape: press the open modal's dismiss button, if it has one. Returns true if handled. */
function escOv(): boolean {
  if (!isOpen() || document.querySelector('.drs')) return false;
  for (const sel of DISMISS) {
    const b = md().querySelector<HTMLButtonElement>(sel);
    if (b && !b.disabled) {
      b.click();
      return true;
    }
  }
  return false;
}

/** Keep Tab / Shift+Tab inside the open modal. */
function trapTab(e: KeyboardEvent) {
  if (e.key !== 'Tab' || !isOpen()) return;
  const items = [...md().querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.closest('[hidden],[inert]'),
  );
  if (!items.length) {
    e.preventDefault();
    md().focus();
    return;
  }
  const first = items[0],
    last = items[items.length - 1],
    a = document.activeElement as HTMLElement | null;
  if (!a || !md().contains(a)) {
    e.preventDefault();
    first.focus();
  } else if (e.shiftKey && a === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && a === last) {
    e.preventDefault();
    first.focus();
  }
}
addEventListener('keydown', trapTab);

export { ov, closeOv, escOv };
