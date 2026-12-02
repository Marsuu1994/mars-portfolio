import type {ReactNode} from 'react';
import {CaseDrawing} from '@/content/productSection';
import {BoardLoopSketch} from './BoardLoopSketch';
import {BoardSheetSketch} from './BoardSheetSketch';
import {CrossedCircleSketch} from './CrossedCircleSketch';
import {McpServerSketch} from './McpServerSketch';
import {OpenPathsSketch} from './OpenPathsSketch';
import {StackedSheetsSketch} from './StackedSheetsSketch';
import {SKETCH} from './sketchStyles';

/** The note in the corner of every placeholder sketch */
const PLACEHOLDER_NOTE = 'placeholder sketch';

const SKETCH_OF: Record<CaseDrawing, () => ReactNode> = {
  [CaseDrawing.BoardSheet]: BoardSheetSketch,
  [CaseDrawing.McpServer]: McpServerSketch,
  [CaseDrawing.BoardLoop]: BoardLoopSketch,
  [CaseDrawing.OpenPaths]: OpenPathsSketch,
  [CaseDrawing.StackedSheets]: StackedSheetsSketch,
  [CaseDrawing.CrossedCircle]: CrossedCircleSketch,
};

interface CaseDrawingFigureProps {
  drawing: CaseDrawing;
  /** What the drawing shows, for a reader who can't see it */
  label: string;
}

/**
 * A case's drawing, filling its place in the drawing area. It is drawn in
 * the theme's variables, so it follows the theme.
 */
export const CaseDrawingFigure = ({drawing, label}: CaseDrawingFigureProps) => {
  const Sketch = SKETCH_OF[drawing];

  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={label}
      className="block size-full"
    >
      <Sketch />
      <text className={SKETCH.note} x={388} y={22} textAnchor="end">
        {PLACEHOLDER_NOTE}
      </text>
    </svg>
  );
};
