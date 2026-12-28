import type {ReactNode} from 'react';

interface DrawingLayerProps {
  /** The drawing's canvas, in its own units */
  canvas: {width: number; height: number};
  /** The still shapes this layer holds, on the canvas */
  children: ReactNode;
}

/**
 * Still parts of a playing drawing, laid over the whole drawing: a playing
 * drawing stacks these and its moving parts in the order they are drawn, so
 * a signal can run under a gate and over a line.
 */
export const DrawingLayer = ({
  canvas: {width, height},
  children,
}: DrawingLayerProps) => (
  <svg
    viewBox={`0 0 ${width} ${height}`}
    className="absolute inset-0 block size-full overflow-visible"
    aria-hidden
  >
    {children}
  </svg>
);
