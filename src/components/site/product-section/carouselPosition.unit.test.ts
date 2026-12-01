// Spec: design/specs/product-section.md
import {describe, expect, it} from 'vitest';
import {caseAfterStep, caseAtScroll, positionLabel} from './carouselPosition';

/**
 * A drawing area 300px wide with three cases: each drawing takes 280px and
 * the peek 20px, so the strip is 840px long and scrolls 540px at most.
 */
const AREA = {caseStep: 280, maxScroll: 540, caseCount: 3};

describe('carousel position', () => {
  it('A3 the case shown follows where the drawing area has scrolled to: the drawing that starts nearest, and the last one at the end', () => {
    expect(caseAtScroll({...AREA, scrollLeft: 0})).toBe(0);
    expect(caseAtScroll({...AREA, scrollLeft: 139})).toBe(0);
    expect(caseAtScroll({...AREA, scrollLeft: 141})).toBe(1);
    expect(caseAtScroll({...AREA, scrollLeft: 280})).toBe(1);
    expect(caseAtScroll({...AREA, scrollLeft: 419})).toBe(1);
    expect(caseAtScroll({...AREA, scrollLeft: 421})).toBe(2);
    // The last drawing stops 20px short of the left edge, where the previous one peeks
    expect(caseAtScroll({...AREA, scrollLeft: 540})).toBe(2);
    expect(caseAtScroll({...AREA, scrollLeft: 539})).toBe(2);
    // A card with one case, or one not laid out yet, shows its first case
    expect(
      caseAtScroll({scrollLeft: 0, caseStep: 0, maxScroll: 0, caseCount: 1}),
    ).toBe(0);
  });

  it('R3 a step back from the first case, or forward from the last, stays on that case', () => {
    expect(caseAfterStep(0, -1, 3)).toBe(0);
    expect(caseAfterStep(2, 1, 3)).toBe(2);
    expect(caseAfterStep(0, 1, 3)).toBe(1);
    expect(caseAfterStep(1, 1, 3)).toBe(2);
    expect(caseAfterStep(2, -1, 3)).toBe(1);
    expect(caseAfterStep(1, -1, 3)).toBe(0);
  });

  it('SEAL-2 the position reads the case number, then how many cases the card holds', () => {
    expect(positionLabel(0, 3)).toBe('1 / 3');
    expect(positionLabel(1, 3)).toBe('2 / 3');
    expect(positionLabel(2, 3)).toBe('3 / 3');
    expect(positionLabel(0, 2)).toBe('1 / 2');
  });
});
