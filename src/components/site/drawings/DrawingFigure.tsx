import type {ComponentType} from 'react';
import {Drawing} from '@/content/drawings';
import type {DrawingProps} from './drawingProps';
import {AgenticWorkflowDrawing} from './AgenticWorkflowDrawing';
import {CommerceCenterFigure} from './CommerceCenterFigure';
import {DiaryToPaintDrawing} from './DiaryToPaintDrawing';
import {EmailFigure} from './EmailFigure';
import {FeatureTimelineDrawing} from './FeatureTimelineDrawing';
import {FireworkLifeDrawing} from './firework-life/FireworkLifeDrawing';
import {FutureDirectionsDrawing} from './FutureDirectionsDrawing';
import {HaloTrialsDrawing} from './HaloTrialsDrawing';
import {IdeaLibraryDrawing} from './idea-library/IdeaLibraryDrawing';
import {JiraMappingDrawing} from './JiraMappingDrawing';
import {JarvisFigure} from './JarvisFigure';
import {LakeSunsetDrawing} from './lake-sunset/LakeSunsetDrawing';
import {LetsCookDrawing} from './LetsCookDrawing';
import {McpPlannerDrawing} from './McpPlannerDrawing';
import {PainPointsAndIdeasDrawing} from './PainPointsAndIdeasDrawing';
import {PlanningContextDrawing} from './PlanningContextDrawing';
import {PlanningStagesDrawing} from './PlanningStagesDrawing';
import {PortfolioDrawing} from './PortfolioDrawing';
import {SharedHarnessDrawing} from './SharedHarnessDrawing';
import {SpecBoundAutonomyDrawing} from './spec-bound-autonomy/SpecBoundAutonomyDrawing';
import {SpecMismatchDrawing} from './SpecMismatchDrawing';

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
  [Drawing.SpecMismatch]: SpecMismatchDrawing,
  [Drawing.FeatureTimeline]: FeatureTimelineDrawing,
  [Drawing.SharedHarness]: SharedHarnessDrawing,
  [Drawing.PlanningStages]: PlanningStagesDrawing,
  [Drawing.PlanningContext]: PlanningContextDrawing,
  [Drawing.FireworkLife]: FireworkLifeDrawing,
  [Drawing.HaloTrials]: HaloTrialsDrawing,
  [Drawing.LakeSunset]: LakeSunsetDrawing,
};

interface DrawingFigureProps extends DrawingProps {
  drawing: Drawing;
}

/** The drawing a case's content or an article names, with its label. */
export const DrawingFigure = ({drawing, label}: DrawingFigureProps) => {
  const Component = DRAWING_OF[drawing];
  return <Component label={label} />;
};
