// Spec: design/specs/product-section.md
import {describe, expect, it} from 'vitest';
import {MAX_CASES, SECTION_CARDS} from './productSection';

describe('the product section content', () => {
  it('R5 a card holds at most three cases', () => {
    expect(MAX_CASES).toBe(3);
    for (const {name, cases} of SECTION_CARDS) {
      expect(cases.length, name).toBeGreaterThan(0);
      expect(cases.length, name).toBeLessThanOrEqual(3);
    }
  });
});
