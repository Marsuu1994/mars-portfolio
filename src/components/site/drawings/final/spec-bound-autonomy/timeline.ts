/**
 * When everything in the Spec-Bound Autonomy drawing moves, in seconds from
 * the start of each loop, and the SMIL timing each moving part takes. Every
 * animation runs over the whole loop, from one start, and repeats with it,
 * so they stay in step.
 */
import {
  FORK_X,
  GATE_LEFT,
  GATE_RIGHT,
  HARNESS_RIGHT,
  JOIN_BUS_X,
  JOIN_X,
  MIDDLE_Y,
  REDO_PATH_LENGTH,
  SHIP_PATH_LENGTH,
} from './geometry';

/** How fast every red signal runs along a line, in drawing units a second */
const SIGNAL_PACE = 157;
/** How long the ink signal takes to carry the spec into the harness */
const INK_RUN = 1;
/** How long the harness's dashed box runs, each time Claude builds */
const HARNESS_RUN = 1;
/** How long a signal stays in its gate while the gate tests it */
const TEST_LENGTH = 0.8;
/** The red cross's flashes: it shows, hides, shows, hides, and shows to stay */
const CROSS_FLASH = 0.2;
const CROSS_FLASH_COUNT = 5;
/** After the last signal of the first round reaches the join, the join's ring lights */
const JOIN_RING_DELAY = 0.7;
/** The join's ring: fading in, holding, fading out */
const JOIN_RING_STEPS = [0.12, 0.43, 0.15];
/** After the join's ring lights, the build goes back and the open locks shut */
const REDO_DELAY = 0.4;
/** Into the harness's second run, the red cross and the red lock go */
const FAILURE_CLEARS_AFTER = 0.6;
/** After the last signal of the second round reaches the join, the build ships */
const SHIP_DELAY = 0.8;
/** PROD's ring: fading in, holding, fading out */
const PROD_RING_STEPS = [0.2, 0.6, 0.4];
/** After PROD's ring fades, the four locks shut together, and a moment later the loop starts over */
const LOCKS_SHUT_DELAY = 0.3;
const START_OVER_DELAY = 0.4;

/** The distance a signal runs from the harness to a gate on row `rowY`, and from it to the join */
const runToGate = (rowY: number) =>
  FORK_X - HARNESS_RIGHT + Math.abs(rowY - MIDDLE_Y) + GATE_LEFT - FORK_X;
const runFromGate = (rowY: number) =>
  JOIN_BUS_X - GATE_RIGHT + Math.abs(rowY - MIDDLE_Y) + JOIN_X - JOIN_BUS_X;
const GATE_WIDTH = GATE_RIGHT - GATE_LEFT;

/** One signal's run through a gate: where it is along its line, and when */
export interface GateRun {
  /** When it leaves the harness */
  departs: number;
  /** When it goes into its gate, and when it leaves it, tested */
  entersGate: number;
  leavesGate: number;
  /** When it reaches the join */
  reachesJoin: number;
  /** Its line's length, and how far along it the gate starts and ends */
  length: number;
  gateStart: number;
  gateEnd: number;
}

/** The run of a signal that leaves the harness at `departs` for the gate on row `rowY`. */
export const gateRun = (rowY: number, departs: number): GateRun => {
  const toGate = runToGate(rowY);
  const fromGate = runFromGate(rowY);
  const entersGate = departs + toGate / SIGNAL_PACE;
  const leavesGate = entersGate + TEST_LENGTH;
  return {
    departs,
    entersGate,
    leavesGate,
    reachesJoin: leavesGate + fromGate / SIGNAL_PACE,
    length: toGate + GATE_WIDTH + fromGate,
    gateStart: toGate,
    gateEnd: toGate + GATE_WIDTH,
  };
};

/** When the last of a round's signals, leaving together for the gates on `gateRows`, reaches the join */
const lastAtJoin = (gateRows: readonly number[], departs: number) =>
  Math.max(...gateRows.map(rowY => gateRun(rowY, departs).reachesJoin));

/**
 * The moments of the play, worked out in order from the gates' rows: each
 * step starts when the one before it ends.
 */
export const playMoments = (gateRows: readonly number[]) => {
  const harnessRuns = INK_RUN;
  const roundOneDeparts = harnessRuns + HARNESS_RUN;
  const roundOneAtJoin = lastAtJoin(gateRows, roundOneDeparts);
  const joinRingLights = roundOneAtJoin + JOIN_RING_DELAY;
  const redoDeparts = joinRingLights + REDO_DELAY;
  const redoArrives = redoDeparts + REDO_PATH_LENGTH / SIGNAL_PACE;
  const roundTwoDeparts = redoArrives + HARNESS_RUN;
  const roundTwoAtJoin = lastAtJoin(gateRows, roundTwoDeparts);
  const shipDeparts = roundTwoAtJoin + SHIP_DELAY;
  const shipArrives = shipDeparts + SHIP_PATH_LENGTH / SIGNAL_PACE;
  const prodRingEnds = PROD_RING_STEPS.reduce(
    (end, step) => end + step,
    shipArrives,
  );
  return {
    inkArrives: INK_RUN,
    harnessRuns,
    roundOneDeparts,
    joinRingLights,
    redoDeparts,
    redoArrives,
    failureClears: redoArrives + FAILURE_CLEARS_AFTER,
    roundTwoDeparts,
    shipDeparts,
    shipArrives,
    locksShut: prodRingEnds + LOCKS_SHUT_DELAY,
    playLength: prodRingEnds + LOCKS_SHUT_DELAY + START_OVER_DELAY,
  };
};

/** The moments a light shows: each moment a step of its fade in, hold and fade out */
export const ringMoments = (start: number, steps: readonly number[]) =>
  steps.reduce<number[]>(
    (moments, step) => [...moments, moments[moments.length - 1] + step],
    [start],
  );

export const JOIN_RING = JOIN_RING_STEPS;
export const PROD_RING = PROD_RING_STEPS;

/** When the red cross flips: showing at the first, hiding at the next, and so on */
export const crossFlips = (failsAt: number) =>
  Array.from(
    {length: CROSS_FLASH_COUNT},
    (_, flip) => failsAt + flip * CROSS_FLASH,
  );

/**
 * A SMIL animation's timing over one loop: it waits until the drawing starts
 * it, then repeats for as long as the drawing plays.
 */
export const smilTiming = (playLength: number) => ({
  begin: 'indefinite',
  dur: `${playLength}s`,
  repeatCount: 'indefinite',
});

/** Moments in seconds, as SMIL key times: shares of the play, from 0 */
export const keyTimesOf = (moments: readonly number[], playLength: number) =>
  moments.map(moment => (moment / playLength).toFixed(4)).join(';');

/**
 * A value that switches between two at `flips`, starting on `first`: SMIL
 * `values` and `keyTimes` for a discrete animation.
 */
export const switchesAt = (
  flips: readonly number[],
  first: number,
  playLength: number,
) => {
  const values = [0, ...flips].map((_moment, index) =>
    index % 2 === 0 ? first : 1 - first,
  );
  return {
    calcMode: 'discrete',
    values: values.join(';'),
    keyTimes: keyTimesOf([0, ...flips], playLength),
  };
};
