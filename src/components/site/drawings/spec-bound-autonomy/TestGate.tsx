import {DRAWING_PEN} from '../common/drawingPen';
import {type SceneKind, isPlaying} from '../common/movingDrawing';
import {GateCross} from './GateCross';
import {GateLock} from './GateLock';
import {GATE_HEIGHT, GATE_LEFT, GATE_RIGHT} from './geometry';
import {NAME_INSET, SPEC_ID_INSET, gateMarks, lockSchedule} from './lockStates';
import {type Gate, PEN} from './scene';
import {Shape} from '../common/Shape';

interface TestGateProps {
  gate: Gate;
  kind: SceneKind;
}

/**
 * One gate: the kind of test it names, the spec item it checks, and, in the
 * still frame, its lock at its right end as the first round left it, with
 * the red cross beside a gate that failed. While the drawing plays, its lock
 * and cross move over it instead (`GateLockParts`).
 */
export const TestGate = ({gate, kind}: TestGateProps) => {
  const {name, specId, rowY, failsFirstRound} = gate;
  const {top} = gateMarks(gate);
  // The state the still frame shows: the first round's result
  const [{state: stillState}] = lockSchedule(gate);
  return (
    <g>
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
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
      {!isPlaying(kind) && (
        <>
          <GateLock gate={gate} state={stillState} />
          {failsFirstRound && <GateCross gate={gate} />}
        </>
      )}
    </g>
  );
};
