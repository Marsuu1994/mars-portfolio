// Spec: design/specs/details-page.md
import {describe, expect, it} from 'vitest';
import {DETAIL_SLUGS, detailHref, detailPageOf} from './details';

describe('detail pages', () => {
  it('details-page:ADDR-2 every slug is lower-case letters, digits and hyphens, and no two cases share one', () => {
    expect(DETAIL_SLUGS).toHaveLength(11);
    for (const slug of DETAIL_SLUGS)
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(new Set(DETAIL_SLUGS).size).toBe(DETAIL_SLUGS.length);
  });

  it('details-page:ADDR-1 each case has its page at /details/<slug>, and an unknown slug has none', () => {
    for (const slug of DETAIL_SLUGS) {
      expect(detailHref(slug)).toBe(`/details/${slug}`);
      expect(detailPageOf(slug)?.entry.displayCase.slug).toBe(slug);
    }
    expect(detailPageOf('no-such-case')).toBeUndefined();
  });
});
