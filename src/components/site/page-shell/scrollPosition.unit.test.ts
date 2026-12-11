// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {
  currentSectionIndex,
  dotPositions,
  maxScrollOf,
  scrollProgress,
} from './scrollPosition';

const WINDOW = 800;
/** Five sections, each one window tall */
const TOPS = [0, 800, 1600, 2400, 3200];
const PAGE = 4000;
const MAX_SCROLL = maxScrollOf(PAGE, WINDOW);

describe('scrollPosition', () => {
  it('home:RL-2 the fill is empty at the top of the page, full at the bottom, and grows in between', () => {
    expect(scrollProgress(0, MAX_SCROLL)).toBe(0);
    expect(scrollProgress(MAX_SCROLL, MAX_SCROLL)).toBe(1);
    expect(scrollProgress(MAX_SCROLL / 4, MAX_SCROLL)).toBe(0.25);
    expect(scrollProgress(-40, MAX_SCROLL)).toBe(0);
    expect(scrollProgress(MAX_SCROLL + 40, MAX_SCROLL)).toBe(1);
  });

  it('home:RL-3 a dot sits where its section starts, so the fill reaches it when the section starts at the top of the window', () => {
    const positions = dotPositions(TOPS, MAX_SCROLL);
    expect(positions).toEqual([0, 0.25, 0.5, 0.75, 1]);
    TOPS.forEach((top, index) =>
      expect(scrollProgress(top, MAX_SCROLL)).toBe(positions[index]),
    );
  });

  it('home:RL-6 when a section grows, the dots after it move down the rail to match', () => {
    const grownTops = [0, 800, 2400, 3200, 4000];
    const grownMax = maxScrollOf(4800, WINDOW);
    const positions = dotPositions(grownTops, grownMax);
    expect(positions).toEqual([0, 0.2, 0.6, 0.8, 1]);
    grownTops.forEach((top, index) =>
      expect(scrollProgress(top, grownMax)).toBe(positions[index]),
    );
  });

  it('home:R1 a section becomes current once it reaches the upper half of the window', () => {
    const current = (scrollY: number) =>
      currentSectionIndex({
        sectionTops: TOPS,
        scrollY,
        viewportHeight: WINDOW,
        maxScroll: MAX_SCROLL,
      });
    expect(current(0)).toBe(0);
    // Projects starts at 1600: still in the lower half of the window
    expect(current(1600 - WINDOW * 0.6)).toBe(1);
    // and now in the upper half
    expect(current(1600 - WINDOW * 0.4)).toBe(2);
    expect(current(2400)).toBe(3);
  });

  it('home:R1 at the bottom of the page the last section is current, even when it never reaches the upper half', () => {
    const tallFirst = [0, 3000, 3300, 3500, 3700];
    const maxScroll = maxScrollOf(4000, WINDOW);
    const current = (scrollY: number) =>
      currentSectionIndex({
        sectionTops: tallFirst,
        scrollY,
        viewportHeight: WINDOW,
        maxScroll,
      });
    expect(current(maxScroll - 40)).toBe(3);
    expect(current(maxScroll)).toBe(4);
  });
});
