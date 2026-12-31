import type {ReactNode} from 'react';
import {type DrawingProps, drawingRatioStyle} from './drawingProps';

interface MovingDrawingFrameProps extends DrawingProps {
  /** The drawing's canvas, in its own units */
  width: number;
  height: number;
  /** The playing drawing: its layers of still parts and its moving parts, in the order they are drawn */
  children: ReactNode;
  /** The drawing's still frame: shown in its place when the system asks for reduced motion */
  still: ReactNode;
}

/**
 * Where a drawing that moves is drawn, the one place that sets what it is
 * to a reader: an image with its label. The playing drawing is a stack of
 * layers as tall as the canvas makes it; the still frame is one SVG, shown
 * instead under reduced motion.
 */
export const MovingDrawingFrame = ({
  label,
  width,
  height,
  children,
  still,
}: MovingDrawingFrameProps) => (
  <>
    <div
      role="img"
      aria-label={label}
      className="relative w-full motion-reduce:hidden"
      style={{
        aspectRatio: `${width} / ${height}`,
        ...drawingRatioStyle(width, height),
      }}
    >
      {children}
    </div>
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="hidden h-auto w-full motion-reduce:block"
      style={drawingRatioStyle(width, height)}
    >
      {still}
    </svg>
  </>
);
