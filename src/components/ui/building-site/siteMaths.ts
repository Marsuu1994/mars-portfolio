/** The small sums the building site's drawing is made of. */

/** A spot on the drawing: how far right, then how far down */
export type Point = readonly [x: number, y: number];

export const FULL_TURN = Math.PI * 2;

/** A number held between two others, 0 and 1 unless they are given */
export const clamp = (value: number, least = 0, most = 1) =>
  Math.min(most, Math.max(least, value));

/** The number `share` of the way from one number to another */
export const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

/** The remainder of a division, never below 0 */
export const wrap = (value: number, length: number) =>
  ((value % length) + length) % length;

/** How far `time` is through a stretch of time, from 0 to 1 */
export const progress = (time: number, start: number, end: number) =>
  clamp((time - start) / (end - start));

export const easeIn = (share: number) => share * share;
export const easeOut = (share: number) => 1 - Math.pow(1 - share, 3);
export const easeInOut = (share: number) =>
  share < 0.5 ? 2 * share * share : 1 - Math.pow(-2 * share + 2, 2) / 2;

/** A number in [0, 1) that looks random, and is the same each time for one seed */
export const scatter = (seed: number) => {
  const large = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return large - Math.floor(large);
};
