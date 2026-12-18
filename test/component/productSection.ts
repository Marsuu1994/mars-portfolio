/**
 * Helpers for the tests of a section card with more than one case
 * (`carouselCards.tsx`): find its parts the way a reader does, and measure
 * what the reader sees of them.
 */
import {expect} from 'vitest';
import {page} from 'vitest/browser';
import {
  NEXT_CASE_LABEL,
  PREVIOUS_CASE_LABEL,
  carouselLabel,
} from '@/components/ui/display-box/constants';
import {isDrawingsOwnMotion, isShown} from './homePage';

/** A section card, by the name on its seal strip */
export const card = (name: string) =>
  page.getByRole('region', {name: carouselLabel(name), exact: true});

/** A CSS selector for a section card, for the browser commands */
export const cardSelector = (name: string) =>
  `[aria-label="${carouselLabel(name)}"]`;

export const nextArrow = (name: string) =>
  card(name).getByRole('button', {name: NEXT_CASE_LABEL, includeHidden: true});
export const previousArrow = (name: string) =>
  card(name).getByRole('button', {
    name: PREVIOUS_CASE_LABEL,
    includeHidden: true,
  });

/** A card's drawings, one for each case, in order */
export const drawings = (name: string) =>
  card(name).getByRole('group').elements() as HTMLElement[];

/** The strip of drawings that scrolls sideways inside the drawing area */
export const drawingStrip = (name: string) =>
  drawings(name)[0].parentElement as HTMLElement;

/** A card's drawing area: the strip's frame, which the arrows sit over */
export const drawingArea = (name: string) =>
  drawingStrip(name).parentElement as HTMLElement;

/** The position on a card's seal strip: `1 / 3` */
export const position = (name: string) => card(name).getByText(/^\d+ \/ \d+$/);
export const positionOf = (name: string) =>
  position(name).element().textContent;

/** A card's seal strip: the row its position sits in */
export const sealStrip = (name: string) =>
  position(name).element().parentElement as HTMLElement;

/** The title of the case a card shows now */
export const caseTitle = (name: string) => card(name).getByRole('heading');

/** The text of the case a card shows now: its title's row and its description */
export const caseText = (name: string) =>
  caseTitle(name).element().parentElement?.parentElement as HTMLElement;

/** The description of the case a card shows now */
export const caseDescription = (name: string) =>
  caseText(name).querySelector('p') as HTMLElement;

/** How much of the drawing area's width a drawing shows in, from 0 to 1 */
export const shownShare = (drawing: Element, area: Element) => {
  const {left, right} = drawing.getBoundingClientRect();
  const {
    left: areaLeft,
    right: areaRight,
    width,
  } = area.getBoundingClientRect();
  return (
    Math.max(0, Math.min(right, areaRight) - Math.max(left, areaLeft)) / width
  );
};

/** Whether an arrow can be seen: drawn, and not faded out */
export const arrowIsShown = (arrow: Element) =>
  isShown(arrow) && getComputedStyle(arrow).opacity !== '0';

/**
 * Which way an arrow's chevron points: its tip is the middle of its stroke,
 * to the left or the right of where the stroke starts.
 */
export const chevronDirection = (arrow: Element) => {
  const stroke = arrow.querySelector('path') as SVGPathElement;
  const tip = stroke.getPointAtLength(stroke.getTotalLength() / 2);
  return tip.x > stroke.getPointAtLength(0).x ? 'right' : 'left';
};

/** How far an element's centre is from another's, sideways and up and down */
export const centreOffset = (inner: Element, outer: Element) => {
  const innerBox = inner.getBoundingClientRect();
  const outerBox = outer.getBoundingClientRect();
  return {
    sideways: Math.abs(
      innerBox.left + innerBox.width / 2 - (outerBox.left + outerBox.width / 2),
    ),
    upAndDown: Math.abs(
      innerBox.top + innerBox.height / 2 - (outerBox.top + outerBox.height / 2),
    ),
  };
};

/** Wait until a card shows `label` as its position, and its strip has come to rest there. */
export const expectPosition = async (name: string, label: string) => {
  await expect.poll(() => positionOf(name), {timeout: 3000}).toBe(label);
  const caseIndex = Number(label.split(' / ')[0]) - 1;
  await expect
    .poll(() => restsOnCase(name, caseIndex), {timeout: 3000})
    .toBe(true);
};

/**
 * Whether a card's strip rests on a case: that case's drawing starts at the
 * drawing area's left edge, or, for the last case, ends at its right edge.
 */
export const restsOnCase = (name: string, caseIndex: number) => {
  const area = drawingArea(name).getBoundingClientRect();
  const all = drawings(name);
  const drawing = all[caseIndex].getBoundingClientRect();
  return caseIndex === all.length - 1 && caseIndex > 0
    ? Math.abs(drawing.right - area.right) < 1.5
    : Math.abs(drawing.left - area.left) < 1.5;
};

/** Record how far a card's strip has scrolled, every frame for `durationMs`. */
export const trackStripScroll = (name: string, durationMs: number) =>
  new Promise<number[]>(resolve => {
    const strip = drawingStrip(name);
    const samples = [strip.scrollLeft];
    const start = performance.now();
    const sample = () => {
      samples.push(strip.scrollLeft);
      if (performance.now() - start < durationMs) {
        requestAnimationFrame(sample);
      } else {
        resolve(samples);
      }
    };
    requestAnimationFrame(sample);
  });

/** A CSS selector for a card's drawing area: the second of the card's three parts */
export const drawingAreaSelector = (name: string) =>
  `${cardSelector(name)} > :nth-child(2)`;

/** Count the CSS transitions and animations playing under `root`, every frame for `durationMs`, and return the most seen. */
export const mostMotionsDuring = (
  root: Element | Document,
  durationMs: number,
) =>
  new Promise<number>(resolve => {
    let most = 0;
    const start = performance.now();
    const sample = () => {
      // A moving drawing's own motions are held by its own tests
      const playing = (
        root instanceof Document
          ? root.getAnimations()
          : root.getAnimations({subtree: true})
      ).filter(animation => !isDrawingsOwnMotion(animation));
      most = Math.max(most, playing.length);
      if (performance.now() - start < durationMs) {
        requestAnimationFrame(sample);
      } else {
        resolve(most);
      }
    };
    sample();
  });

/** Wait `durationMs`, for what the page does by itself after a while. */
export const wait = (durationMs: number) =>
  new Promise<void>(resolve => {
    setTimeout(resolve, durationMs);
  });
