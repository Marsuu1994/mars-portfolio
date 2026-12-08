import {classNames} from '@/components/ui/classNames';
import {SKETCH} from '@/components/ui/sketch/sketchStyles';
import {SketchFrame} from '@/components/ui/sketch/SketchFrame';
import type {CaseDrawingProps} from './caseDrawingProps';

/** Placeholder sketch: one path branching into open options. */
export const OpenPathsSketch = ({label}: CaseDrawingProps) => (
  <SketchFrame label={label}>
    <circle className={SKETCH.solid} cx={70} cy={150} r={10} />
    {/* Three paths from the start: one firm, one in red, one faint */}
    <path className={SKETCH.line} d="M80 146C150 120 190 80 268 72" />
    <path
      className={classNames(SKETCH.accentLine, SKETCH.dashed)}
      d="M80 150C160 150 200 150 276 150"
    />
    <path
      className={classNames(SKETCH.quietLine, SKETCH.dashed)}
      d="M80 154C150 182 190 224 268 230"
    />
    <circle className={SKETCH.box} cx={282} cy={72} r={14} />
    <circle
      className={classNames(SKETCH.quietBox, SKETCH.dashed)}
      cx={292}
      cy={150}
      r={16}
    />
    <circle
      className={classNames(SKETCH.quietBox, SKETCH.dashed)}
      cx={282}
      cy={230}
      r={14}
    />
    <text className={SKETCH.question} x={286} y={158} textAnchor="middle">
      ?
    </text>
    <path
      className={classNames(SKETCH.quietLine, SKETCH.dashed)}
      d="M300 72H352"
    />
    <path
      className={classNames(SKETCH.quietLine, SKETCH.dashed)}
      d="M308 150H360"
    />
  </SketchFrame>
);
