/**
 * Helpers for any drawing that moves (`DrawingPlayer`): find its two SVGs,
 * scroll it in and out of the window, and read how it is playing. They read
 * the drawing's clock, never what it shows (test/README.md › Displayed
 * objects). A drawing's test calls `movingDrawing` with the element the
 * drawing sits in.
 *
 * A drawing's SMIL clock always reads as paused: `DrawingPlayer` holds it and
 * moves it on itself. So a drawing plays when its clock moves on.
 */
import {expect} from 'vitest';
import {CutEdge} from './demoVideo';
import {nextFrames, scrollToInstantly} from './homePage';

/** Long enough for a playing drawing's clock to move on several times */
const CLOCK_CHECK_MS = 200;
/** Long enough for a drawing that was going to start to have started */
export const SETTLE_MS = 600;

/** Whether an SVG is drawn on the page */
export const isDrawn = (svg: SVGSVGElement) => svg.getClientRects().length > 0;

/** The helpers for the moving drawing in `place`, the element it sits in. */
export const movingDrawing = (place: () => Element) => {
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
  /** The drawing's SMIL animations, each of which runs over one time round and repeats */
  const animations = () =>
    Array.from(
      playingSvg().querySelectorAll<SVGAnimationElement>(
        'animate, animateMotion, animateTransform, set',
      ),
    );

  return {
    playingSvg,
    stillSvg,
    playTime,
    isRunning,
    animations,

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
  };
};
