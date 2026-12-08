import {classNames} from '@/components/ui/classNames';
import {
  ArrowHeadDirection,
  SKETCH,
  arrowHeadPath,
} from '@/components/ui/sketch/sketchStyles';
import {SketchFrame} from '@/components/ui/sketch/SketchFrame';
import type {CaseDrawingProps} from './caseDrawingProps';

/** Where the three columns of the small board in the middle start */
const BOARD_COLUMN_XS = [174, 193, 212];

/** Placeholder sketch: a loop drawn around the board. */
export const BoardLoopSketch = ({label}: CaseDrawingProps) => (
  <SketchFrame label={label}>
    <circle
      className={classNames(SKETCH.quietLine, SKETCH.dashed)}
      cx={200}
      cy={146}
      r={82}
    />
    {/* Three arcs of the loop, each ending in an arrow head */}
    <path className={SKETCH.line} d="M130 102A82 82 0 0 1 262 92" />
    <path
      className={SKETCH.line}
      d={arrowHeadPath(262, 92, ArrowHeadDirection.Right)}
    />
    <path className={SKETCH.line} d="M280 166A82 82 0 0 1 204 228" />
    <path
      className={SKETCH.line}
      d={arrowHeadPath(204, 228, ArrowHeadDirection.Left)}
    />
    <path className={SKETCH.line} d="M160 218A82 82 0 0 1 118 138" />
    <path
      className={SKETCH.line}
      d={arrowHeadPath(118, 138, ArrowHeadDirection.Up)}
    />
    <circle className={SKETCH.solid} cx={124} cy={114} r={5} />
    <circle className={SKETCH.accent} cx={280} cy={142} r={6} />
    <circle className={SKETCH.solid} cx={174} cy={224} r={5} />
    {/* The board */}
    <rect
      className={SKETCH.box}
      x={166}
      y={124}
      width={68}
      height={46}
      rx={4}
    />
    {BOARD_COLUMN_XS.map(columnX => (
      <rect
        key={columnX}
        className={SKETCH.wash}
        x={columnX}
        y={132}
        width={14}
        height={30}
        rx={2}
      />
    ))}
  </SketchFrame>
);
