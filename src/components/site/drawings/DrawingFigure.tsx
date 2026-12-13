import type {ComponentType} from 'react';
import {Drawing} from '@/content/drawings';
import type {DrawingProps} from './drawingProps';
import {SpecToPreviewDrawing} from './article/SpecToPreviewDrawing';
import {ThreeKindsOfWorkDrawing} from './article/ThreeKindsOfWorkDrawing';
import {AgenticWorkflowDrawing} from './final/AgenticWorkflowDrawing';
import {CommerceCenterFigure} from './final/CommerceCenterFigure';
import {DiaryToPaintDrawing} from './final/DiaryToPaintDrawing';
import {EmailFigure} from './final/EmailFigure';
import {FutureDirectionsDrawing} from './final/FutureDirectionsDrawing';
import {JarvisFigure} from './final/JarvisFigure';
import {McpPlannerDrawing} from './final/McpPlannerDrawing';
import {SpecBoundAutonomyDrawing} from './final/spec-bound-autonomy/SpecBoundAutonomyDrawing';
import {IdeaLibrarySketch} from './IdeaLibrarySketch';
import {LetsCookSketch} from './LetsCookSketch';
import {PortfolioSketch} from './PortfolioSketch';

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
  [Drawing.SpecToPreview]: SpecToPreviewDrawing,
  [Drawing.ThreeKindsOfWork]: ThreeKindsOfWorkDrawing,
  [Drawing.Portfolio]: PortfolioSketch,
  [Drawing.IdeaLibrary]: IdeaLibrarySketch,
  [Drawing.LetsCook]: LetsCookSketch,
};

interface DrawingFigureProps extends DrawingProps {
  drawing: Drawing;
}

/** The drawing a case's content names, with the case's label. */
export const DrawingFigure = ({drawing, label}: DrawingFigureProps) => {
  const Component = DRAWING_OF[drawing];
  return <Component label={label} />;
};
