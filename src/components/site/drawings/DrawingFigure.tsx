import type {ComponentType} from 'react';
import {Drawing} from '@/content/drawings';
import {CrossedCircleSketch} from './CrossedCircleSketch';
import type {DrawingProps} from './drawingProps';
import {AgenticWorkflowDrawing} from './final/AgenticWorkflowDrawing';
import {CommerceCenterFigure} from './final/CommerceCenterFigure';
import {DiaryToPaintDrawing} from './final/DiaryToPaintDrawing';
import {EmailFigure} from './final/EmailFigure';
import {FutureDirectionsDrawing} from './final/FutureDirectionsDrawing';
import {IdeaLibraryDrawing} from './final/idea-library/IdeaLibraryDrawing';
import {JarvisFigure} from './final/JarvisFigure';
import {LetsCookDrawing} from './final/LetsCookDrawing';
import {McpPlannerDrawing} from './final/McpPlannerDrawing';
import {PortfolioDrawing} from './final/PortfolioDrawing';
import {SpecBoundAutonomyDrawing} from './final/spec-bound-autonomy/SpecBoundAutonomyDrawing';
import {StackedSheetsSketch} from './StackedSheetsSketch';

/** The component that draws each drawing */
const DRAWING_OF: Record<Drawing, ComponentType<DrawingProps>> = {
  [Drawing.AgenticWorkflow]: AgenticWorkflowDrawing,
  [Drawing.SpecBoundAutonomy]: SpecBoundAutonomyDrawing,
  [Drawing.McpPlanner]: McpPlannerDrawing,
  [Drawing.FutureDirections]: FutureDirectionsDrawing,
  [Drawing.Jarvis]: JarvisFigure,
  [Drawing.Email]: EmailFigure,
  [Drawing.CommerceCenter]: CommerceCenterFigure,
  [Drawing.DiaryToPaint]: DiaryToPaintDrawing,
  [Drawing.IdeaLibrary]: IdeaLibraryDrawing,
  [Drawing.StackedSheets]: StackedSheetsSketch,
  [Drawing.CrossedCircle]: CrossedCircleSketch,
  [Drawing.Portfolio]: PortfolioDrawing,
  [Drawing.LetsCook]: LetsCookDrawing,
};

interface DrawingFigureProps extends DrawingProps {
  drawing: Drawing;
}

/** The drawing a case's content names, with the case's label. */
export const DrawingFigure = ({drawing, label}: DrawingFigureProps) => {
  const Component = DRAWING_OF[drawing];
  return <Component label={label} />;
};
