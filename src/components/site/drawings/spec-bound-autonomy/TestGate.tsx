import {DRAWING_PEN} from '../common/drawingPen';
import {GATE_HEIGHT, GATE_LEFT, GATE_RIGHT} from './geometry';
import {type SceneKind, isPlaying, smilTiming} from '../common/movingDrawing';
import {type Gate, MOMENTS, PEN} from './scene';
import {crossFlips, gateRun, switchesAt} from './timeline';

interface TestGateProps {
  gate: Gate;
  kind: SceneKind;
}

/** Where the gate's words and its lock sit, from its left edge */
const NAME_INSET = 9;
const SPEC_ID_INSET = 41;
const LOCK_INSET = 69;
/** The lock's body */
const LOCK_WIDTH = 10;
const LOCK_HEIGHT = 7.5;
/** The red cross, beside the gate's right edge */
const CROSS_INSET = 4;
const CROSS_HALF = 3;

/** Where a gate's test stands, as its lock shows it (spec SBA-3) */
enum LockState {
  /** Not yet tested: shut, a firm line with the gold halo */
  Untested = 'untested',
  /** Passed: open, in green */
  Passed = 'passed',
  /** Failed: shut, in red, with the red cross beside the gate */
  Failed = 'failed',
}
const LOCK_STATES = Object.values(LockState);

/** How a lock looks in each state: whether its shackle is open, and its pen */
const LOCK_LOOK: Record<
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
interface LockChange {
  at: number;
  state: LockState;
}

/** The moments a state starts or stops showing, over a loop that starts not yet tested */
const flipsOf = (schedule: readonly LockChange[], state: LockState) => {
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

const {redoArrives, roundOneDeparts, roundTwoDeparts, locksShut, playLength} =
  MOMENTS;
const timing = smilTiming(playLength);

/**
 * One gate: the kind of test it names, the spec item it checks, and its lock
 * at its right end (spec SBA-2-2). While the drawing plays, the lock opens as
 * a signal leaves the gate tested, and a gate that fails keeps its lock shut
 * and red, with a red cross beside it (SBA-3, MO-2). A lock changes between
 * shut and open at once (MO-2).
 */
export const TestGate = ({
  gate: {name, specId, rowY, failsFirstRound},
  kind,
}: TestGateProps) => {
  const top = rowY - GATE_HEIGHT / 2;
  const lockLeft = GATE_LEFT + LOCK_INSET;
  const lockTop = rowY - 1.5;
  const shackleLeft = lockLeft + 2.3;
  const shackleRight = lockLeft + LOCK_WIDTH - 2.3;
  // The shackle shut, both its feet in the body; open, raised, its right foot out
  const shutShackle = `M${shackleLeft} ${lockTop}L${shackleLeft} ${lockTop - 3}A2.7 2.7 0 0 1 ${shackleRight} ${lockTop - 3}L${shackleRight} ${lockTop}`;
  const openShackle = `M${shackleLeft} ${lockTop}L${shackleLeft} ${lockTop - 6}A2.7 2.7 0 0 1 ${shackleRight} ${lockTop - 6}L${shackleRight} ${lockTop - 4.5}`;
  const crossLeft = GATE_RIGHT + CROSS_INSET;
  const cross = `M${crossLeft} ${rowY - CROSS_HALF}L${crossLeft + 2 * CROSS_HALF} ${rowY + CROSS_HALF}M${crossLeft + 2 * CROSS_HALF} ${rowY - CROSS_HALF}L${crossLeft} ${rowY + CROSS_HALF}`;

  const roundOne = gateRun(rowY, roundOneDeparts);
  const roundTwo = gateRun(rowY, roundTwoDeparts);
  // Where the lock's test stands through a loop: tested in the first round,
  // back to not yet tested when the redo starts, passed in the second round,
  // and not yet tested again as the loop ends
  const schedule: readonly LockChange[] = [
    {
      at: roundOne.leavesGate,
      state: failsFirstRound ? LockState.Failed : LockState.Passed,
    },
    {at: redoArrives, state: LockState.Untested},
    {at: roundTwo.leavesGate, state: LockState.Passed},
    {at: locksShut, state: LockState.Untested},
  ];
  // The state the still frame shows: the first round's result
  const [{state: stillState}] = schedule;

  const renderLock = (state: LockState) => {
    const {open, shackleClassName, boxClassName} = LOCK_LOOK[state];
    return (
      <>
        <path
          className={shackleClassName}
          d={open ? openShackle : shutShackle}
        />
        <rect
          className={boxClassName}
          x={lockLeft}
          y={lockTop}
          width={LOCK_WIDTH}
          height={LOCK_HEIGHT}
          rx={1.2}
        />
      </>
    );
  };

  /** Each state the lock takes in a loop, shown only while it holds; it switches at once (spec MO-2) */
  const renderPlayingLock = () =>
    LOCK_STATES.filter(
      state =>
        state === LockState.Untested ||
        schedule.some(change => change.state === state),
    ).map(state => (
      <g key={state} opacity={state === LockState.Untested ? 1 : 0}>
        <animate
          {...timing}
          attributeName="opacity"
          {...switchesAt(
            flipsOf(schedule, state),
            state === LockState.Untested ? 1 : 0,
            playLength,
          )}
        />
        {renderLock(state)}
      </g>
    ));

  const renderCross = () => {
    if (!failsFirstRound) return null;
    if (!isPlaying(kind)) {
      return <path className={DRAWING_PEN.fineAccentLine} d={cross} />;
    }
    // It flashes twice, then stays until the redo starts
    const flips = [...crossFlips(roundOne.leavesGate), redoArrives];
    return (
      <path className={DRAWING_PEN.fineAccentLine} d={cross} opacity={0}>
        <animate
          {...timing}
          attributeName="opacity"
          {...switchesAt(flips, 0, playLength)}
        />
      </path>
    );
  };

  return (
    <g>
      <rect
        className={DRAWING_PEN.fineBox}
        x={GATE_LEFT}
        y={top}
        width={GATE_RIGHT - GATE_LEFT}
        height={GATE_HEIGHT}
        rx={2}
      />
      <text
        className={DRAWING_PEN.label}
        x={GATE_LEFT + NAME_INSET}
        y={rowY + 3.5}
      >
        {name}
      </text>
      <text className={PEN.specId} x={GATE_LEFT + SPEC_ID_INSET} y={rowY + 3.3}>
        {specId}
      </text>
      <g>{isPlaying(kind) ? renderPlayingLock() : renderLock(stillState)}</g>
      {renderCross()}
    </g>
  );
};
