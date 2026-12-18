import {DRAWING_PEN} from '../common/drawingPen';
import {CROSS_HALF, gateMarks} from './lockStates';
import type {Gate} from './scene';

interface GateCrossProps {
  gate: Gate;
}

/** The red cross beside a gate that failed */
export const GateCross = ({gate}: GateCrossProps) => {
  const {rowY} = gate;
  const {crossLeft} = gateMarks(gate);
  return (
    <path
      className={DRAWING_PEN.fineAccentLine}
      d={`M${crossLeft} ${rowY - CROSS_HALF}L${crossLeft + 2 * CROSS_HALF} ${rowY + CROSS_HALF}M${crossLeft + 2 * CROSS_HALF} ${rowY - CROSS_HALF}L${crossLeft} ${rowY + CROSS_HALF}`}
    />
  );
};
