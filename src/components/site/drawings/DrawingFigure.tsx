import type {ComponentType} from 'react';
import {Drawing} from '@/content/drawings';
import {BoardLoopSketch} from './BoardLoopSketch';
import {CrossedCircleSketch} from './CrossedCircleSketch';
import {DiarySketch} from './DiarySketch';
import type {DrawingProps} from './drawingProps';
import {AgenticWorkflowDrawing} from './final/AgenticWorkflowDrawing';
import {CommerceCenterFigure} from './final/CommerceCenterFigure';
import {EmailFigure} from './final/EmailFigure';
import {JarvisFigure} from './final/JarvisFigure';
import {IdeaLibrarySketch} from './IdeaLibrarySketch';
import {LetsCookSketch} from './LetsCookSketch';
import {McpServerSketch} from './McpServerSketch';
import {OpenPathsSketch} from './OpenPathsSketch';
import {PortfolioSketch} from './PortfolioSketch';
import {StackedSheetsSketch} from './StackedSheetsSketch';

/** The component that draws each drawing */
const DRAWING_OF: Record<Drawing, ComponentType<DrawingProps>> = {
  [Drawing.AgenticWorkflow]: AgenticWorkflowDrawing,
  [Drawing.Jarvis]: JarvisFigure,
  [Drawing.Email]: EmailFigure,
  [Drawing.CommerceCenter]: CommerceCenterFigure,
  [Drawing.McpServer]: McpServerSketch,
  [Drawing.BoardLoop]: BoardLoopSketch,
  [Drawing.OpenPaths]: OpenPathsSketch,
  [Drawing.StackedSheets]: StackedSheetsSketch,
  [Drawing.CrossedCircle]: CrossedCircleSketch,
  [Drawing.Portfolio]: PortfolioSketch,
  [Drawing.Diary]: DiarySketch,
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
