import { describe, expect, it } from 'vitest';
import { safeUrl, srcLinks } from '../../src/ui/sources';

describe('source links (live data from the API)', () => {
  it('only https URLs survive', () => {
    expect(safeUrl('https://example.org/a')).toBe('https://example.org/a');
    for (const u of ['http://example.org', 'javascript:alert(1)', 'data:text/html,x', '', 5, null])
      expect(safeUrl(u)).toBeNull();
  });

  it('renders escaped, noopener links and drops unsafe ones', () => {
    const html = srcLinks([
      { url: 'https://a.example/x?q="1"', title: '<b>A</b>' },
      { url: 'javascript:alert(1)', title: 'bad' },
      { url: 'http://plain.example', title: 'plain' },
    ]);
    expect(html).toBe(
      '<a href="https://a.example/x?q=&quot;1&quot;" target="_blank" rel="noopener">&lt;b&gt;A&lt;/b&gt;</a>',
    );
  });

  it('caps at four links and tolerates junk input', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({
      url: `https://s${i}.example`,
      title: `S${i}`,
    }));
    expect(srcLinks(many).match(/<a /g)).toHaveLength(4);
    expect(srcLinks(undefined)).toBe('');
    expect(srcLinks('nope')).toBe('');
  });
});
