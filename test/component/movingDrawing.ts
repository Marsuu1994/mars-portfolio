/**
 * Helpers for any drawing that moves (`DrawingPlayer`): find its two SVGs,
 * scroll it in and out of the window, read how it is playing, film it one
 * moment at a time, and measure its parts in its own units. Each drawing's
 * own helpers build on `movingDrawing`, given the element the drawing sits in.
 *
 * A drawing's SMIL clock always reads as paused: `DrawingPlayer` holds it and
 * moves it on itself. So a drawing plays when its clock moves on, and a test
 * holds its clock the way a reader does, by taking the focus away from the
 * page's window, then sets it where it wants.
 */
import {expect} from 'vitest';
import {CutEdge} from './demoVideo';
import {
  comeBackToWindow,
  leaveWindow,
  nextFrames,
  scrollToInstantly,
} from './homePage';

/** The gap between a film's frames, in seconds */
export const FILM_STEP = 0.05;
/** Long enough for a playing drawing's clock to move on several times */
const CLOCK_CHECK_MS = 200;

/** Whether an SVG is drawn on the page */
export const isDrawn = (svg: SVGSVGElement) => svg.getClientRects().length > 0;

/** A part of a drawing's box, in the drawing's own units */
export const drawingBox = (element: SVGGraphicsElement) => {
  const {x, y, width, height} = element.getBBox();
  return new DOMRect(x, y, width, height);
};
/** The middle of a box, across and down */
export const centreXOf = ({left, right}: DOMRect) => (left + right) / 2;
export const centreYOf = ({top, bottom}: DOMRect) => (top + bottom) / 2;

/** One moment of a film: its time, and the drawing as `read` sees it then */
export type FilmFrameOf<Moment> = Moment & {at: number};

/**
 * The helpers for the moving drawing in `place`, the element it sits in,
 * which `read` reads at one moment.
 */
export const movingDrawing = <Moment extends object>(
  place: () => Element,
  read: (svg: SVGSVGElement) => Moment,
) => {
  /** The drawing's two SVGs: the one that plays, and the still frame reduced motion shows */
  const svgs = () =>
    Array.from(place().querySelectorAll('svg')) as SVGSVGElement[];
  const playingSvg = () => svgs()[0];
  const stillSvg = () => svgs()[1];
  /** Where the drawing is in its play, in seconds */
  const playTime = () => playingSvg().getCurrentTime();
  /** Whether the drawing's clock moves on, over a moment */
  const isRunning = async () => {
    const from = playTime();
    await new Promise(resolve => setTimeout(resolve, CLOCK_CHECK_MS));
    return playTime() !== from;
  };
  /**
   * Stop the drawing where it is, as it stops when the reader goes to
   * another window, and set its clock to `at` seconds.
   */
  const holdAt = async (at: number) => {
    await leaveWindow();
    playingSvg().setCurrentTime(at);
    await nextFrames(2);
  };

  return {
    playingSvg,
    stillSvg,
    playTime,
    isRunning,
    holdAt,
    /** Let a held drawing play on from where its clock stands. */
    letPlay: comeBackToWindow,
    /** The drawing as the reader sees it now, in the SVG that shows */
    momentNow: () => read(isDrawn(playingSvg()) ? playingSvg() : stillSvg()),

    /**
     * Scroll the window so that `share` of the drawing is in it, the rest
     * cut off by the window's bottom edge (scrolling down to it) or its top
     * edge (scrolling on past it).
     */
    showShareOfDrawing: async (share: number, edge: CutEdge) => {
      await nextFrames(3);
      const {top, height} = place().getBoundingClientRect();
      const drawingTop = top + window.scrollY;
      switch (edge) {
        case CutEdge.Bottom:
          await scrollToInstantly(
            drawingTop - window.innerHeight + share * height,
          );
          break;
        case CutEdge.Top:
          await scrollToInstantly(drawingTop + (1 - share) * height);
          break;
        default: {
          const unhandled: never = edge;
          throw new Error(`Unknown edge: ${String(unhandled)}`);
        }
      }
    },

    /** How much of the drawing is in the window, from 0 to 1 */
    shareInWindow: () => {
      const {top, bottom, height} = place().getBoundingClientRect();
      return (
        Math.max(0, Math.min(bottom, window.innerHeight) - Math.max(top, 0)) /
        height
      );
    },

    /** Wait until the drawing plays on from where it is. */
    expectPlaying: async () => {
      const from = playTime();
      await expect.poll(() => playTime() > from, {timeout: 3000}).toBe(true);
    },

    /** Wait until the drawing's clock stands still. */
    expectPaused: () => expect.poll(isRunning, {timeout: 3000}).toBe(false),

    /**
     * Film the drawing once it has started: hold its clock and set it to
     * every moment from `from` to `until` seconds, reading the drawing at each.
     */
    filmDrawing: async (until: number, from = 0) => {
      const svg = playingSvg();
      await leaveWindow();
      const frames: FilmFrameOf<Moment>[] = [];
      for (let step = 0; from + step * FILM_STEP <= until + 1e-9; step++) {
        const at = Math.round((from + step * FILM_STEP) * 100) / 100;
        svg.setCurrentTime(at);
        await nextFrames(1);
        frames.push({...read(svg), at});
      }
      return frames;
    },
  };
};
