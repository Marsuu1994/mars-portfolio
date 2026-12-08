import type {ComponentType} from 'react';
import {CaseDrawing} from '@/content/productSection';
import {AgenticWorkflowDrawing} from './AgenticWorkflowDrawing';
import {BoardLoopSketch} from './BoardLoopSketch';
import type {CaseDrawingProps} from './caseDrawingProps';
import {CrossedCircleSketch} from './CrossedCircleSketch';
import {McpServerSketch} from './McpServerSketch';
import {OpenPathsSketch} from './OpenPathsSketch';
import {StackedSheetsSketch} from './StackedSheetsSketch';

/** The component that draws each drawing a case can show */
const DRAWING_OF: Record<CaseDrawing, ComponentType<CaseDrawingProps>> = {
  [CaseDrawing.AgenticWorkflow]: AgenticWorkflowDrawing,
  [CaseDrawing.McpServer]: McpServerSketch,
  [CaseDrawing.BoardLoop]: BoardLoopSketch,
  [CaseDrawing.OpenPaths]: OpenPathsSketch,
  [CaseDrawing.StackedSheets]: StackedSheetsSketch,
  [CaseDrawing.CrossedCircle]: CrossedCircleSketch,
};

interface CaseDrawingFigureProps extends CaseDrawingProps {
  drawing: CaseDrawing;
}

/**
 * A case's drawing, filling its place in the drawing area: the component its
 * `drawing` names, given its label. It is drawn in the theme's variables, so
 * it follows the theme.
 */
export const CaseDrawingFigure = ({drawing, label}: CaseDrawingFigureProps) => {
  const Drawing = DRAWING_OF[drawing];

  return <Drawing label={label} />;
};
