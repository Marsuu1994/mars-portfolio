import type {ReactNode} from 'react';
import {FIGURE_SVG_CLASS_NAME} from './figurePen';

/** The width of a figure's desktop drawing, and the narrow one's, in its own units */
const WIDE_VIEW_BOX = '0 0 640 344';
const NARROW_WIDTH = 320;

interface FigureFrameProps {
  /** What the figure shows, for a reader who can't see it */
  label: string;
  /** The drawing on desktop */
  wide: ReactNode;
  /** The drawing on a phone: narrower and taller */
  narrow: ReactNode;
  /** How tall the narrow drawing is, in its own units */
  narrowHeight: number;
}

/**
 * A complexity figure, as wide as its box: the wide drawing on desktop, and
 * on a phone the narrow one, laid out for its width.
 */
export const FigureFrame = ({
  label,
  wide,
  narrow,
  narrowHeight,
}: FigureFrameProps) => (
  <>
    <svg
      viewBox={WIDE_VIEW_BOX}
      role="img"
      aria-label={label}
      className={`${FIGURE_SVG_CLASS_NAME} max-phone:hidden`}
    >
      {wide}
    </svg>
    <svg
      viewBox={`0 0 ${NARROW_WIDTH} ${narrowHeight}`}
      role="img"
      aria-label={label}
      className={`${FIGURE_SVG_CLASS_NAME} hidden max-phone:block`}
    >
      {narrow}
    </svg>
  </>
);
