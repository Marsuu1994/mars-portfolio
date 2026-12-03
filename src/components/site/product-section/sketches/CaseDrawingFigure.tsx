import type {ReactNode} from 'react';
import {CaseDrawing} from '@/content/productSection';
import {BoardLoopSketch} from './BoardLoopSketch';
import {BoardSheetSketch} from './BoardSheetSketch';
import {CrossedCircleSketch} from './CrossedCircleSketch';
import {McpServerSketch} from './McpServerSketch';
import {OpenPathsSketch} from './OpenPathsSketch';
import {StackedSheetsSketch} from './StackedSheetsSketch';
import {SketchFrame} from '@/components/ui/sketch/SketchFrame';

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
    <SketchFrame label={label}>
      <Sketch />
    </SketchFrame>
  );
};
