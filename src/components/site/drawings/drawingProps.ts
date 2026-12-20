import type {CSSProperties} from 'react';

/** What every drawing takes */
export interface DrawingProps {
  /**
   * The drawing's accessible name, its case's label: a screen reader reads it
   * out in place of the picture
   */
  label: string;
}

/**
 * A drawing's width over its height, as the CSS variable a place that caps
 * its height reads (`drawing-cap-*` in globals.css)
 */
export const drawingRatioStyle = (width: number, height: number) =>
  ({'--drawing-ratio': width / height}) as CSSProperties;
