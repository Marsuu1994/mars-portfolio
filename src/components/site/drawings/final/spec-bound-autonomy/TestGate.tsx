import {SKETCH} from '../../common/sketchStyles';
import {GATE_HEIGHT, GATE_LEFT, GATE_RIGHT} from './geometry';
import {type Gate, MOMENTS, PEN, type SceneKind, isPlaying} from './scene';
import {crossFlips, gateRun, smilTiming, switchesAt} from './timeline';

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

const {
  redoDeparts,
  roundOneDeparts,
  roundTwoDeparts,
  failureClears,
  locksShut,
  playLength,
} = MOMENTS;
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
  // The lock opens as each passing signal leaves, shuts as the build goes
  // back, and shuts with the others at the end of the loop
  const lockFlips = failsFirstRound
    ? [roundTwo.leavesGate, locksShut]
    : [roundOne.leavesGate, redoDeparts, roundTwo.leavesGate, locksShut];
  const failureFlips = [roundOne.leavesGate, failureClears];

  const renderLockBody = (className: string) => (
    <rect
      className={className}
      x={lockLeft}
      y={lockTop}
      width={LOCK_WIDTH}
      height={LOCK_HEIGHT}
      rx={1.2}
    />
  );

  const renderPlayingLock = () => (
    <>
      <path className={SKETCH.fineLine} d={shutShackle} opacity={1}>
        <animate
          {...timing}
          attributeName="opacity"
          {...switchesAt(lockFlips, 1, playLength)}
        />
      </path>
      <path className={SKETCH.fineLine} d={openShackle} opacity={0}>
        <animate
          {...timing}
          attributeName="opacity"
          {...switchesAt(lockFlips, 0, playLength)}
        />
      </path>
      {renderLockBody(SKETCH.fineBox)}
      {failsFirstRound && (
        <g opacity={0}>
          <animate
            {...timing}
            attributeName="opacity"
            {...switchesAt(failureFlips, 0, playLength)}
          />
          <path className={PEN.redMark} d={shutShackle} />
          {renderLockBody(PEN.redBox)}
        </g>
      )}
    </>
  );

  const renderStillLock = () =>
    failsFirstRound ? (
      <>
        <path className={PEN.redMark} d={shutShackle} />
        {renderLockBody(PEN.redBox)}
      </>
    ) : (
      <>
        <path className={SKETCH.fineLine} d={openShackle} />
        {renderLockBody(SKETCH.fineBox)}
      </>
    );

  const renderCross = () => {
    if (!failsFirstRound) return null;
    if (!isPlaying(kind)) {
      return <path className={PEN.redMark} d={cross} />;
    }
    // It flashes twice, then stays until the build has gone back
    const flips = [...crossFlips(roundOne.leavesGate), failureClears];
    return (
      <path className={PEN.redMark} d={cross} opacity={0}>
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
        className={SKETCH.fineBox}
        x={GATE_LEFT}
        y={top}
        width={GATE_RIGHT - GATE_LEFT}
        height={GATE_HEIGHT}
        rx={2}
      />
      <text className={SKETCH.label} x={GATE_LEFT + NAME_INSET} y={rowY + 3.5}>
        {name}
      </text>
      <text className={PEN.specId} x={GATE_LEFT + SPEC_ID_INSET} y={rowY + 3.3}>
        {specId}
      </text>
      <g>{isPlaying(kind) ? renderPlayingLock() : renderStillLock()}</g>
      {renderCross()}
    </g>
  );
};
