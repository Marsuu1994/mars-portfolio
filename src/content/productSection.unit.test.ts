// Spec: design/specs/product-section.md
import {describe, expect, it} from 'vitest';
import {SECTION_CARDS} from './productSection';

describe('the product section content', () => {
  it('product-section:R6 a card holds at most three cases', () => {
    for (const {name, cases} of SECTION_CARDS) {
      expect(cases.length, name).toBeGreaterThan(0);
      expect(cases.length, name).toBeLessThanOrEqual(3);
    }
  });
});
