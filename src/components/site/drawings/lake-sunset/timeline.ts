/**
 * When everything in the lake sunset drawing moves, in seconds from the
 * start of each loop: the sun goes down over the first half and comes back
 * the same way over the second.
 */
import {LINEAR, fadeMotion, moveMotion} from '../common/movingDrawing';

export const PLAY_LENGTH = 28;

/** When the sun starts to sink, and when it is down */
const SINKS = 1.12;
const DOWN = 12.88;
/** How far the sun's centre is above the horizon at its highest, and below it at its lowest */
const HIGHEST = -125;
const LOWEST = 12;

/** When the window starts to light up, and when it is lit */
const LIGHTS = 7.7;
const LIT = 10.5;

/** How strongly the water's lines show, at their faintest and their brightest */
const FAINT = 0.45;
const BRIGHT = 1;
/** How many times each line of the water brightens and fades in a loop, from the horizon down: unlike its neighbours, so they never move as one */
const SHIMMERS = [4, 5, 3, 4, 5, 3, 4];

/** `moments` of the first half, then the same ones on the way back */
const thereAndBack = (moments: readonly number[]) => [
  ...moments,
  ...moments.map(moment => PLAY_LENGTH - moment).reverse(),
];

const EASE_IN_OUT = 'ease-in-out';

export const SUN_MOTION = moveMotion(
  [HIGHEST, HIGHEST, LOWEST, LOWEST, HIGHEST, HIGHEST].map(offset => ({
    y: offset,
  })),
  thereAndBack([0, SINKS, DOWN]),
  EASE_IN_OUT,
);

export const WINDOW_MOTION = fadeMotion(
  [0, 0, 1, 1, 0, 0],
  thereAndBack([0, LIGHTS, LIT]),
  LINEAR,
);

/** The shimmer of the water's line at `index`: every other line starts bright */
export const shimmerMotion = (index: number) => {
  const turns = SHIMMERS[index] * 2;
  const moments = Array.from(
    {length: turns + 1},
    (_, turn) => (turn / turns) * PLAY_LENGTH,
  );
  return fadeMotion(
    moments.map((_, turn) => ((turn + index) % 2 === 0 ? BRIGHT : FAINT)),
    moments,
    EASE_IN_OUT,
  );
};
