/**
 * Helpers for the Spec-Bound Autonomy drawing's component tests: find the
 * drawing on the home page, and play, read and film it with the helpers
 * every moving drawing shares (`movingDrawing.ts`).
 */
import {type DrawingMoment, readDrawing} from '../specBoundAutonomy';
import {
  FILM_STEP,
  type FilmFrameOf,
  centreXOf,
  centreYOf,
  drawingBox,
  isDrawn,
  movingDrawing,
} from './movingDrawing';
import {boxParts} from './displayBox';

export {FILM_STEP, centreXOf, centreYOf, drawingBox, isDrawn};

/** The card whose case the drawing is */
export const ENGINEERING = 'Engineering';

/** The Engineering card's picture: the drawing's place */
export const drawingPlace = () => boxParts(ENGINEERING)[1];

const playback = movingDrawing(drawingPlace, readDrawing);
export const {
  playingSvg,
  stillSvg,
  momentNow,
  playTime,
  isRunning,
  holdAt,
  letPlay,
  showShareOfDrawing,
  shareInWindow,
  expectPlaying,
  expectPaused,
  filmDrawing,
} = playback;

/** One moment of a film: its time, and the drawing as it is then */
export type FilmFrame = FilmFrameOf<DrawingMoment>;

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
