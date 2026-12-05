import type {ReactNode} from 'react';
import {SKETCH} from './sketchStyles';

/** The note in the corner of every placeholder sketch */
const PLACEHOLDER_NOTE = 'placeholder sketch';

interface SketchFrameProps {
  /** What the sketch shows, for a reader who can't see it */
  label: string;
  /** The sketch's shapes, drawn on a 400 by 300 page */
  children: ReactNode;
}

/**
 * A placeholder sketch, 4 wide to 3 tall, fitted to its place and centred
 * in it, with its note in the top right corner. It is drawn in the theme's variables, so it
 * follows the theme.
 */
export const SketchFrame = ({label, children}: SketchFrameProps) => (
  <svg
    viewBox="0 0 400 300"
    role="img"
    aria-label={label}
    className="block size-full"
  >
    {children}
    <text className={SKETCH.note} x={388} y={22} textAnchor="end">
      {PLACEHOLDER_NOTE}
    </text>
  </svg>
);
