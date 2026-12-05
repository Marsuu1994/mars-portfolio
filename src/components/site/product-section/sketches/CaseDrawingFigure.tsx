import type {ReactNode} from 'react';
import {CaseDrawing} from '@/content/productSection';
import {AgenticWorkflowDrawing} from './AgenticWorkflowDrawing';
import {BoardLoopSketch} from './BoardLoopSketch';
import {CrossedCircleSketch} from './CrossedCircleSketch';
import {McpServerSketch} from './McpServerSketch';
import {OpenPathsSketch} from './OpenPathsSketch';
import {StackedSheetsSketch} from './StackedSheetsSketch';
import {SketchFrame} from '@/components/ui/sketch/SketchFrame';

/** A placeholder sketch, drawn in the placeholder frame with its note */
const framed = (label: string, sketch: ReactNode) => (
  <SketchFrame label={label}>{sketch}</SketchFrame>
);

/**
 * Each drawing, drawn with its label: a finished one on a page of its own, a
 * placeholder as its sketch in the placeholder frame
 */
const DRAWING_OF: Record<CaseDrawing, (label: string) => ReactNode> = {
  [CaseDrawing.AgenticWorkflow]: label => (
    <AgenticWorkflowDrawing label={label} />
  ),
  [CaseDrawing.McpServer]: label => framed(label, <McpServerSketch />),
  [CaseDrawing.BoardLoop]: label => framed(label, <BoardLoopSketch />),
  [CaseDrawing.OpenPaths]: label => framed(label, <OpenPathsSketch />),
  [CaseDrawing.StackedSheets]: label => framed(label, <StackedSheetsSketch />),
  [CaseDrawing.CrossedCircle]: label => framed(label, <CrossedCircleSketch />),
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
export const CaseDrawingFigure = ({drawing, label}: CaseDrawingFigureProps) =>
  DRAWING_OF[drawing](label);
