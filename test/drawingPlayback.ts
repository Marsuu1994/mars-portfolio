/**
 * How a drawing that moves is playing, read in an e2e journey: where its
 * clock stands, and whether it moves on over a moment. Its moving parts are
 * Web Animations, all of one length and started together, so the drawing's
 * clock is any one of theirs.
 */
import type {Locator} from '@playwright/test';

/** Long enough for a playing drawing's clock to move on several times */
const CLOCK_CHECK_MS = 200;

/** Where the playing drawing `drawing` is in its play, in seconds, and whether its clock moves on */
export const playback = (drawing: Locator) =>
  drawing.evaluate(async (element: Element, checkMs: number) => {
    // The drawing's own motions, not a colour's transition as the theme changes
    const clock = () => {
      const [motion] = element
        .getAnimations({subtree: true})
        .filter(
          animation =>
            !(animation instanceof CSSTransition) &&
            !(animation instanceof CSSAnimation),
        );
      return Number(motion?.currentTime ?? 0) / 1000;
    };
    const from = clock();
    await new Promise(resolve => setTimeout(resolve, checkMs));
    const time = clock();
    return {time, running: time !== from};
  }, CLOCK_CHECK_MS);
