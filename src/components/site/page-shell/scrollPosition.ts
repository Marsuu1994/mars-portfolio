import {BOTTOM_SLACK_PX, CURRENT_SECTION_LINE} from './constants';

const clampToUnit = (value: number) => Math.min(1, Math.max(0, value));

/** How far the page can scroll, never less than a pixel. */
export const maxScrollOf = (pageHeight: number, viewportHeight: number) =>
  Math.max(1, pageHeight - viewportHeight);

/** How much of the page has been scrolled: 0 at the top, 1 at the bottom. */
export const scrollProgress = (scrollY: number, maxScroll: number) =>
  clampToUnit(scrollY / maxScroll);

/**
 * Where each section's dot sits on the rail, from 0 (top) to 1 (bottom): the
 * fill's length when the section's start is at the top of the window. The
 * first dot is always at the top and the last at the bottom.
 */
export const dotPositions = (sectionTops: number[], maxScroll: number) =>
  sectionTops.map((top, index) => {
    if (index === 0) return 0;
    if (index === sectionTops.length - 1) return 1;
    return scrollProgress(top, maxScroll);
  });

interface CurrentSectionInput {
  sectionTops: number[];
  scrollY: number;
  viewportHeight: number;
  maxScroll: number;
}

/**
 * The section the reader is on: the last one whose start has reached the
 * upper half of the window, or the last section at the bottom of the page.
 */
export const currentSectionIndex = ({
  sectionTops,
  scrollY,
  viewportHeight,
  maxScroll,
}: CurrentSectionInput) => {
  if (scrollY >= maxScroll - BOTTOM_SLACK_PX) return sectionTops.length - 1;
  const line = scrollY + viewportHeight * CURRENT_SECTION_LINE;
  return sectionTops.reduce(
    (current, top, index) => (top <= line ? index : current),
    0,
  );
};
