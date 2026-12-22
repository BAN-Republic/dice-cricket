import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

let ov: (h: string, wide?: boolean) => void;
let closeOv: () => void;
let escOv: () => boolean;

beforeAll(async () => {
  document.body.innerHTML = `
    <header><button id="nav">Nav</button></header>
    <main id="app"><button id="opener">Open</button></main>
    <div id="ov"><div class="modal" id="md" role="dialog" aria-modal="true" tabindex="-1"></div></div>`;
  ({ ov, closeOv, escOv } = await import('../../src/ui/overlay'));
});

beforeEach(() => closeOv());

const md = () => document.querySelector('#md') as HTMLElement;
const tab = (shiftKey = false) =>
  dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true }));

describe('overlay', () => {
  it('opens as a labelled dialog and makes the page behind inert', () => {
    ov('<h2>Scorecard</h2><button id="a">A</button><button id="cclose">Close</button>');
    expect(document.querySelector('#ov')!.classList.contains('on')).toBe(true);
    expect(md().getAttribute('role')).toBe('dialog');
    expect(md().getAttribute('aria-modal')).toBe('true');
    const h = md().querySelector('h2')!;
    expect(md().getAttribute('aria-labelledby')).toBe(h.id);
    expect((document.querySelector('main') as any).inert).toBe(true);
    expect((document.querySelector('header') as any).inert).toBe(true);
    expect(document.activeElement!.id).toBe('a');
    closeOv();
    expect((document.querySelector('main') as any).inert).toBe(false);
  });

  it('a modal without a heading still has an accessible name', () => {
    ov('<div class="osum"><p>Over summary</p><button id="osgo">Next over</button></div>');
    expect(md().getAttribute('aria-labelledby')).toBeNull();
    expect(md().getAttribute('aria-label')).toBe('Dialog');
  });

  it('keeps Tab inside the modal', () => {
    ov('<h2>T</h2><button id="a">A</button><button id="b">B</button>');
    (document.querySelector('#b') as HTMLElement).focus();
    tab();
    expect(document.activeElement!.id).toBe('a');
    tab(true);
    expect(document.activeElement!.id).toBe('b');
  });

  it('gives focus back to what had it when the modal closes', () => {
    const opener = document.querySelector('#opener') as HTMLElement;
    opener.focus();
    ov('<h2>One</h2><button id="x">X</button>');
    ov('<h2>Two</h2><button id="y">Y</button>'); // chained modal keeps the first opener
    closeOv();
    expect(document.activeElement).toBe(opener);
  });

  it('Escape presses the dismiss button', () => {
    ov('<h2>Skip ahead</h2><button id="sk1">Over</button><button id="sk0">Cancel</button>');
    const click = vi.fn(() => closeOv());
    (document.querySelector('#sk0') as HTMLElement).onclick = click;
    expect(escOv()).toBe(true);
    expect(click).toHaveBeenCalledOnce();
    expect(document.querySelector('#ov')!.classList.contains('on')).toBe(false);
  });

  it('Escape leaves modals that need a choice alone', () => {
    ov('<h2>The toss</h2><button data-c="h">Heads</button><button data-c="t">Tails</button>');
    expect(escOv()).toBe(false);
    expect(document.querySelector('#ov')!.classList.contains('on')).toBe(true);
  });

  it('Escape does nothing while the DRS prompt is up', () => {
    ov('<h2>Scorecard</h2><button id="cclose">Close</button>');
    const drs = document.createElement('div');
    drs.className = 'drs';
    document.querySelector('main')!.append(drs);
    try {
      expect(escOv()).toBe(false);
    } finally {
      drs.remove();
    }
  });

  it('Escape does nothing when no modal is open', () => {
    expect(escOv()).toBe(false);
  });
});
