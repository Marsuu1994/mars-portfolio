/**
 * A display box's carousel as numbers: which case its drawing area shows
 * for a scroll position, which case a step lands on, and how its position
 * reads.
 */

/** Within this many pixels of the end, the drawing area counts as at its end. */
const END_SLACK_PX = 2;

interface DrawingAreaScroll {
  /** How far the drawing area has scrolled, in pixels */
  scrollLeft: number;
  /** The distance from one case's drawing to the next */
  caseStep: number;
  /** The furthest the drawing area can scroll */
  maxScroll: number;
  caseCount: number;
}

/**
 * The case a drawing area shows at a scroll position: the one whose drawing
 * starts nearest. The last drawing can't reach the left edge, since the
 * previous one peeks there, so the end of the scroll is the last case.
 */
export const caseAtScroll = ({
  scrollLeft,
  caseStep,
  maxScroll,
  caseCount,
}: DrawingAreaScroll) => {
  // Nothing to divide by until the drawings are laid out
  if (caseStep <= 0) return 0;
  if (scrollLeft >= maxScroll - END_SLACK_PX) return caseCount - 1;
  return Math.min(
    caseCount - 1,
    Math.max(0, Math.round(scrollLeft / caseStep)),
  );
};

/**
 * The case `step` cases away from `index`, stopping at the first and the
 * last: the carousel doesn't wrap around (spec R3).
 */
export const caseAfterStep = (index: number, step: number, caseCount: number) =>
  Math.min(caseCount - 1, Math.max(0, index + step));

/** A box's position as its seal strip writes it: `1 / 3` (display-box spec BOX-15). */
export const positionLabel = (index: number, caseCount: number) =>
  `${index + 1} / ${caseCount}`;
