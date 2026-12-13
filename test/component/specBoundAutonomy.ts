/**
 * Helpers for the Spec-Bound Autonomy drawing's component tests: find the
 * drawing on the home page, scroll it in and out of the window, read how it
 * is playing, and film it, one moment at a time.
 */
import {expect} from 'vitest';
import {type DrawingMoment, readDrawing} from '../specBoundAutonomy';
import {CutEdge} from './demoVideo';
import {boxParts} from './displayBox';
import {nextFrames, scrollToInstantly} from './homePage';

/** The card whose case the drawing is: it holds one case, so it is named by its name alone */
const ENGINEERING = 'Engineering';

/** The Engineering card's picture, which the drawing fills */
export const drawingCase = () => boxParts(ENGINEERING)[1];

/** The drawing's two SVGs: the one that plays, and the still frame reduced motion shows */
const svgs = () =>
  Array.from(drawingCase().querySelectorAll('svg')) as SVGSVGElement[];
export const playingSvg = () => svgs()[0];
export const stillSvg = () => svgs()[1];
/** Whether an SVG is drawn on the page */
export const isDrawn = (svg: SVGSVGElement) => svg.getClientRects().length > 0;

/** The drawing as the reader sees it now, in the SVG that shows */
export const momentNow = () =>
  readDrawing(isDrawn(playingSvg()) ? playingSvg() : stillSvg());

/** Where the drawing is in its play, in seconds, and whether its clock runs */
export const playTime = () => playingSvg().getCurrentTime();
export const isRunning = () => !playingSvg().animationsPaused();

/**
 * Scroll the window so that `share` of the drawing is in it, the rest cut
 * off by the window's bottom edge (scrolling down to it) or its top edge
 * (scrolling on past it).
 */
export const showShareOfDrawing = async (share: number, edge: CutEdge) => {
  await nextFrames(3);
  const {top, height} = drawingCase().getBoundingClientRect();
  const drawingTop = top + window.scrollY;
  switch (edge) {
    case CutEdge.Bottom:
      await scrollToInstantly(drawingTop - window.innerHeight + share * height);
      break;
    case CutEdge.Top:
      await scrollToInstantly(drawingTop + (1 - share) * height);
      break;
    default: {
      const unhandled: never = edge;
      throw new Error(`Unknown edge: ${String(unhandled)}`);
    }
  }
};

/** How much of the drawing is in the window, from 0 to 1 */
export const shareInWindow = () => {
  const {top, bottom, height} = drawingCase().getBoundingClientRect();
  return (
    Math.max(0, Math.min(bottom, window.innerHeight) - Math.max(top, 0)) /
    height
  );
};

/** Wait until the drawing plays on from where it is. */
export const expectPlaying = async () => {
  const from = playTime();
  await expect
    .poll(() => isRunning() && playTime() > from, {timeout: 3000})
    .toBe(true);
};

/** Wait until the drawing's clock stands still. */
export const expectPaused = () =>
  expect.poll(isRunning, {timeout: 3000}).toBe(false);

/** One moment of a film: its time, and the drawing as it is then */
export interface FilmFrame extends DrawingMoment {
  at: number;
}

/** The gap between a film's frames, in seconds */
export const FILM_STEP = 0.05;

/**
 * Film the drawing once it has started: hold its clock and set it to every
 * moment from its start to `until` seconds, reading the drawing at each.
 */
export const filmDrawing = async (until: number) => {
  const svg = playingSvg();
  svg.pauseAnimations();
  const frames: FilmFrame[] = [];
  for (let step = 0; step * FILM_STEP <= until; step++) {
    const at = step * FILM_STEP;
    svg.setCurrentTime(at);
    await nextFrames(1);
    frames.push({at, ...readDrawing(svg)});
  }
  return frames;
};

/** A part of the drawing's box, in the drawing's own units */
export const drawingBox = (element: SVGGraphicsElement) => {
  const {x, y, width, height} = element.getBBox();
  return new DOMRect(x, y, width, height);
};
/** The middle of a box, across and down */
export const centreXOf = ({left, right}: DOMRect) => (left + right) / 2;
export const centreYOf = ({top, bottom}: DOMRect) => (top + bottom) / 2;
/** Whether a box holds another whole */
const holds = (outer: DOMRect, inner: DOMRect) =>
  outer.left <= inner.left &&
  outer.right >= inner.right &&
  outer.top <= inner.top &&
  outer.bottom >= inner.bottom;

/** A text in a drawing, by its words */
export const textIn = (svg: SVGSVGElement, words: string) =>
  Array.from(svg.querySelectorAll('text')).find(
    text => text.textContent === words,
  )!;

/** The first shape of the group a text is in: a gate's box, the harness's frame, the join's circle, PROD's tile */
export const shapeBy = (svg: SVGSVGElement, words: string) =>
  textIn(svg, words).parentElement!.querySelector(
    'rect, circle',
  ) as SVGGraphicsElement;

/** The stele: the shape SPEC is written on */
export const steleBox = (svg: SVGSVGElement) => {
  const spec = drawingBox(textIn(svg, 'SPEC'));
  const stele = Array.from(
    svg.querySelectorAll<SVGPathElement>(':scope > path'),
  ).find(path => holds(drawingBox(path), spec))!;
  return drawingBox(stele);
};
