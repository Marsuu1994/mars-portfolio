import type {ComponentType} from 'react';
import {Drawing} from '@/content/drawings';
import type {DrawingProps} from './drawingProps';
import {AgenticWorkflowDrawing} from './AgenticWorkflowDrawing';
import {CommerceCenterFigure} from './CommerceCenterFigure';
import {DiaryToPaintDrawing} from './DiaryToPaintDrawing';
import {EmailFigure} from './EmailFigure';
import {FutureDirectionsDrawing} from './FutureDirectionsDrawing';
import {IdeaLibraryDrawing} from './idea-library/IdeaLibraryDrawing';
import {JiraMappingDrawing} from './JiraMappingDrawing';
import {JarvisFigure} from './JarvisFigure';
import {LetsCookDrawing} from './LetsCookDrawing';
import {McpPlannerDrawing} from './McpPlannerDrawing';
import {PainPointsAndIdeasDrawing} from './PainPointsAndIdeasDrawing';
import {PortfolioDrawing} from './PortfolioDrawing';
import {SpecBoundAutonomyDrawing} from './spec-bound-autonomy/SpecBoundAutonomyDrawing';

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
  [Drawing.Portfolio]: PortfolioDrawing,
  [Drawing.LetsCook]: LetsCookDrawing,
  [Drawing.JiraMapping]: JiraMappingDrawing,
  [Drawing.PainPointsAndIdeas]: PainPointsAndIdeasDrawing,
};

interface DrawingFigureProps extends DrawingProps {
  drawing: Drawing;
}

/** The drawing a case's content or an article names, with its label. */
export const DrawingFigure = ({drawing, label}: DrawingFigureProps) => {
  const Component = DRAWING_OF[drawing];
  return <Component label={label} />;
};
