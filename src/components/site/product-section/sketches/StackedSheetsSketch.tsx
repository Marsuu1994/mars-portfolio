import {SKETCH} from '@/components/ui/sketch/sketchStyles';
import {SketchFrame} from '@/components/ui/sketch/SketchFrame';
import type {CaseDrawingProps} from './caseDrawingProps';

/** Placeholder sketch: three sheets stacked, only so a change of case shows. */
export const StackedSheetsSketch = ({label}: CaseDrawingProps) => (
  <SketchFrame label={label}>
    <rect
      className={SKETCH.wash}
      x={70}
      y={70}
      width={150}
      height={110}
      rx={4}
    />
    <rect
      className={SKETCH.quietBox}
      x={110}
      y={100}
      width={150}
      height={110}
      rx={4}
    />
    <rect
      className={SKETCH.box}
      x={150}
      y={130}
      width={150}
      height={110}
      rx={4}
    />
    <rect
      className={SKETCH.solid}
      x={166}
      y={146}
      width={70}
      height={8}
      rx={2}
    />
    <rect
      className={SKETCH.wash}
      x={166}
      y={162}
      width={110}
      height={5}
      rx={2}
    />
    <rect
      className={SKETCH.accent}
      x={270}
      y={140}
      width={18}
      height={18}
      rx={2}
    />
  </SketchFrame>
);
