/**
 * Helpers for any drawing that moves (`DrawingPlayer`): find the playing
 * drawing and its still frame, scroll it in and out of the window, and read
 * how it is playing. They read the drawing's clock, never what it shows
 * (`.claude/rules/project/tests.md › Displayed objects`). A drawing's test calls
 * `movingDrawing` with the element the drawing sits in.
 *
 * A playing drawing's moving parts are Web Animations, all of one length
 * and started together, so the drawing's clock is any one of theirs.
 */
import {expect} from 'vitest';
import {CutEdge} from './demoVideo';
import {isDrawingsOwnMotion, nextFrames, scrollToInstantly} from './homePage';

/** Long enough for a playing drawing's clock to move on several times */
const CLOCK_CHECK_MS = 200;
/** Long enough for a drawing that was going to start to have started */
export const SETTLE_MS = 600;

/** The files a moving drawing's frame loop would run from: the drawings' own, and the hook its player plays by */
const FRAME_LOOP_SOURCES = ['/site/drawings/', '/ui/useInWindowAndFocused'];

/** Whether an element is drawn on the page */
export const isDrawn = (element: Element) =>
  element.getClientRects().length > 0;

/** The SMIL animations in an element, which a drawing that moves no longer has */
export const smilIn = (element: Element) =>
  element.querySelectorAll('animate, animateMotion, animateTransform, set');

/** The helpers for the moving drawing in `place`, the element it sits in. */
export const movingDrawing = (place: () => Element) => {
  /** The drawing's two images: the one that plays, and the still frame reduced motion shows */
  const images = () => Array.from(place().querySelectorAll('[role="img"]'));
  const playingDrawing = () => images()[0];
  const stillSvg = () => images()[1];
  /** The playing drawing's motions: the ones its player starts, not a colour's transition as the theme changes */
  const animations = () =>
    playingDrawing().getAnimations({subtree: true}).filter(isDrawingsOwnMotion);
  /** Where the drawing is in its play, in seconds */
  const playTime = () => {
    const [first] = animations();
    return first ? Number(first.currentTime) / 1000 : 0;
  };
  /** Move the drawing's clock to `seconds` into its play, every motion together */
  const setPlayTime = (seconds: number) => {
    for (const animation of animations())
      animation.currentTime = seconds * 1000;
  };
  /** Whether the drawing's clock moves on, over a moment */
  const isRunning = async () => {
    const from = playTime();
    await new Promise(resolve => setTimeout(resolve, CLOCK_CHECK_MS));
    return playTime() !== from;
  };

  /**
   * How the playing drawing moves, for its performance: each motion's
   * target and the properties it changes, whether the drawing holds any SMIL,
   * and how many times its player asked for a frame over a moment, as its
   * own frame loop would.
   */
  const howItMoves = async () => {
    // Every motion in the drawing but a colour's transition, a CSS animation included
    const motions = playingDrawing()
      .getAnimations({subtree: true})
      .filter(animation => !(animation instanceof CSSTransition))
      .map(animation => {
        const effect = animation.effect as KeyframeEffect;
        const properties = new Set(
          effect
            .getKeyframes()
            .flatMap(keyframe =>
              Object.keys(keyframe).filter(
                key =>
                  !['offset', 'computedOffset', 'easing', 'composite'].includes(
                    key,
                  ),
              ),
            ),
        );
        return {
          onHtmlElement:
            effect.target instanceof HTMLElement &&
            !(effect.target instanceof SVGElement),
          properties: [...properties].sort(),
          playState: animation.playState,
        };
      });
    const frameRequests: string[] = [];
    const requestFrame = window.requestAnimationFrame;
    window.requestAnimationFrame = callback => {
      frameRequests.push(new Error().stack ?? '');
      return requestFrame.call(window, callback);
    };
    try {
      await new Promise(resolve => setTimeout(resolve, SETTLE_MS));
    } finally {
      window.requestAnimationFrame = requestFrame;
    }
    return {
      motions,
      smil: smilIn(playingDrawing()).length,
      playerFrameRequests: frameRequests.filter(stack =>
        // Asked for by the player, the drawings or the hook that tells the player when to play
        FRAME_LOOP_SOURCES.some(source => stack.includes(source)),
      ).length,
    };
  };

  return {
    playingDrawing,
    howItMoves,
    stillSvg,
    animations,
    playTime,
    setPlayTime,
    isRunning,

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
