/**
 * How a drawing that moves is playing, read in an e2e journey: where its
 * clock stands, and whether it moves on over a moment. The drawing's own SMIL
 * clock stays held, and its player moves it on a frame at a time, so a
 * drawing plays when its clock moves on, not when its animations are unpaused.
 */
import type {Locator} from '@playwright/test';

/** Long enough for a playing drawing's clock to move on several times */
const CLOCK_CHECK_MS = 200;

/** Where the drawing in `svg` is in its play, in seconds, and whether its clock moves on */
export const playback = (svg: Locator) =>
  svg.evaluate(async (element: SVGSVGElement, checkMs: number) => {
    const from = element.getCurrentTime();
    await new Promise(resolve => setTimeout(resolve, checkMs));
    const time = element.getCurrentTime();
    return {time, running: time !== from};
  }, CLOCK_CHECK_MS);
