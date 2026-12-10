import type {ReactNode} from 'react';
import {SKETCH} from './common/sketchStyles';
import {SKETCH_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** The note in the corner of every placeholder sketch */
const PLACEHOLDER_NOTE = 'placeholder sketch';

interface SketchFrameProps extends DrawingProps {
  /** The sketch's shapes, drawn on its 400 by 300 canvas */
  children: ReactNode;
}

/**
 * A placeholder sketch: a drawing on the sketch canvas, with its note in the
 * top right corner. It is drawn in the theme's variables, so it follows the
 * theme.
 */
export const SketchFrame = ({label, children}: SketchFrameProps) => (
  <DrawingFrame label={label} {...SKETCH_CANVAS}>
    {children}
    <text className={SKETCH.note} x={388} y={22} textAnchor="end">
      {PLACEHOLDER_NOTE}
    </text>
  </DrawingFrame>
);
