import {MovingPart} from '../common/MovingPart';
import {switchMotion} from '../common/movingDrawing';
import {CASE_DRAWING_BOX} from '../constants';
import {GateCross} from './GateCross';
import {GateLock} from './GateLock';
import {
  CROSS_HALF,
  LOCK_HEIGHT,
  LOCK_STATES,
  LOCK_WIDTH,
  LockState,
  flipsOf,
  gateMarks,
  lockSchedule,
} from './lockStates';
import {type Gate, MOMENTS} from './scene';
import {crossFlips, gateRun} from './timeline';

interface GateLockPartsProps {
  gate: Gate;
}

/** How far a lock's shackle rises above its body, and room round both for the halo */
const SHACKLE_RISE = 9;
const MARK_MARGIN = 3;

const {redoArrives, roundOneDeparts, playLength} = MOMENTS;

/**
 * A playing gate's lock and cross, laid over the gate: each state the lock
 * takes in a loop is a part of its own, shown only while it holds, so the
 * lock changes at once; the cross of a gate that fails flashes twice, then
 * stays until the redo starts.
 */
export const GateLockParts = ({gate}: GateLockPartsProps) => {
  const {rowY, failsFirstRound} = gate;
  const {lockLeft, lockTop, crossLeft} = gateMarks(gate);
  const schedule = lockSchedule(gate);
  const lockBox = {
    x: lockLeft - MARK_MARGIN,
    y: lockTop - SHACKLE_RISE - MARK_MARGIN,
    width: LOCK_WIDTH + MARK_MARGIN * 2,
    height: LOCK_HEIGHT + SHACKLE_RISE + MARK_MARGIN * 2,
  };
  const states = LOCK_STATES.filter(
    state =>
      state === LockState.Untested ||
      schedule.some(change => change.state === state),
  );
  return (
    <>
      {states.map(state => (
        <MovingPart
          key={state}
          box={lockBox}
          parent={CASE_DRAWING_BOX}
          motions={[
            switchMotion(
              flipsOf(schedule, state),
              state === LockState.Untested,
              playLength,
            ),
          ]}
          playLength={playLength}
        >
          <GateLock gate={gate} state={state} />
        </MovingPart>
      ))}
      {failsFirstRound && (
        <MovingPart
          box={{
            x: crossLeft - MARK_MARGIN,
            y: rowY - CROSS_HALF - MARK_MARGIN,
            width: CROSS_HALF * 2 + MARK_MARGIN * 2,
            height: CROSS_HALF * 2 + MARK_MARGIN * 2,
          }}
          parent={CASE_DRAWING_BOX}
          motions={[
            switchMotion(
              [
                ...crossFlips(gateRun(rowY, roundOneDeparts).leavesGate),
                redoArrives,
              ],
              false,
              playLength,
            ),
          ]}
          playLength={playLength}
        >
          <GateCross gate={gate} />
        </MovingPart>
      )}
    </>
  );
};
