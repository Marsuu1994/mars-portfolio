import {Shape} from '../common/Shape';
import {type Gate} from './scene';
import {
  LOCK_HEIGHT,
  LOCK_LOOK,
  LOCK_WIDTH,
  type LockState,
  gateMarks,
} from './lockStates';

interface GateLockProps {
  gate: Gate;
  state: LockState;
}

/** A gate's lock in one state: its shackle, shut or raised open, and its body */
export const GateLock = ({gate, state}: GateLockProps) => {
  const {lockLeft, lockTop} = gateMarks(gate);
  const {open, shacklePen, boxPen} = LOCK_LOOK[state];
  const shackleLeft = lockLeft + 2.3;
  const shackleRight = lockLeft + LOCK_WIDTH - 2.3;
  // The shackle shut, both its feet in the body; open, raised, its right foot out
  const shackle = open
    ? `M${shackleLeft} ${lockTop}L${shackleLeft} ${lockTop - 6}A2.7 2.7 0 0 1 ${shackleRight} ${lockTop - 6}L${shackleRight} ${lockTop - 4.5}`
    : `M${shackleLeft} ${lockTop}L${shackleLeft} ${lockTop - 3}A2.7 2.7 0 0 1 ${shackleRight} ${lockTop - 3}L${shackleRight} ${lockTop}`;
  return (
    <>
      <Shape as="path" pen={shacklePen} d={shackle} />
      <Shape
        as="rect"
        pen={boxPen}
        x={lockLeft}
        y={lockTop}
        width={LOCK_WIDTH}
        height={LOCK_HEIGHT}
        rx={1.2}
      />
    </>
  );
};
