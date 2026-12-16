/**
 * A gate's lock: where it sits, how it looks in each state, and how its
 * state changes over a loop of the play.
 */
import {DRAWING_PEN} from '../common/drawingPen';
import {GATE_HEIGHT, GATE_LEFT, GATE_RIGHT} from './geometry';
import {type Gate, MOMENTS, PEN} from './scene';
import {gateRun} from './timeline';

/** Where the gate's words and its lock sit, from its left edge */
export const NAME_INSET = 9;
export const SPEC_ID_INSET = 41;
const LOCK_INSET = 69;
/** The lock's body */
export const LOCK_WIDTH = 10;
export const LOCK_HEIGHT = 7.5;
/** The red cross, beside the gate's right edge */
const CROSS_INSET = 4;
export const CROSS_HALF = 3;

/** Where a gate's test stands, as its lock shows it */
export enum LockState {
  /** Not yet tested: shut, a firm line with the gold halo */
  Untested = 'untested',
  /** Passed: open, in green */
  Passed = 'passed',
  /** Failed: shut, in red, with the red cross beside the gate */
  Failed = 'failed',
}
export const LOCK_STATES = Object.values(LockState);

/** How a lock looks in each state: whether its shackle is open, and its pen */
export const LOCK_LOOK: Record<
  LockState,
  {open: boolean; shackleClassName: string; boxClassName: string}
> = {
  [LockState.Untested]: {
    open: false,
    shackleClassName: PEN.untestedShackle,
    boxClassName: PEN.untestedBox,
  },
  [LockState.Passed]: {
    open: true,
    shackleClassName: PEN.passedShackle,
    boxClassName: PEN.passedBox,
  },
  [LockState.Failed]: {
    open: false,
    shackleClassName: DRAWING_PEN.fineAccentLine,
    boxClassName: PEN.redBox,
  },
};

/** A moment the lock's state changes, and the state it changes to */
export interface LockChange {
  at: number;
  state: LockState;
}

/** Where a gate's lock and cross sit */
export const gateMarks = ({rowY}: Gate) => {
  const lockLeft = GATE_LEFT + LOCK_INSET;
  const lockTop = rowY - 1.5;
  return {
    top: rowY - GATE_HEIGHT / 2,
    lockLeft,
    lockTop,
    crossLeft: GATE_RIGHT + CROSS_INSET,
  };
};

const {redoArrives, roundOneDeparts, roundTwoDeparts, locksShut} = MOMENTS;

/**
 * Where the lock's test stands through a loop: tested in the first round,
 * back to not yet tested when the redo starts, passed in the second round,
 * and not yet tested again as the loop ends.
 */
export const lockSchedule = ({
  rowY,
  failsFirstRound,
}: Gate): readonly LockChange[] => [
  {
    at: gateRun(rowY, roundOneDeparts).leavesGate,
    state: failsFirstRound ? LockState.Failed : LockState.Passed,
  },
  {at: redoArrives, state: LockState.Untested},
  {at: gateRun(rowY, roundTwoDeparts).leavesGate, state: LockState.Passed},
  {at: locksShut, state: LockState.Untested},
];

/** The moments a state starts or stops showing, over a loop that starts not yet tested */
export const flipsOf = (schedule: readonly LockChange[], state: LockState) => {
  const flips: number[] = [];
  let showing = state === LockState.Untested;
  for (const {at, state: next} of schedule) {
    if ((next === state) !== showing) {
      flips.push(at);
      showing = !showing;
    }
  }
  return flips;
};
