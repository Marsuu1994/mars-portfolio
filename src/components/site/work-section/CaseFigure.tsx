import type {ComponentType} from 'react';
import {WorkCaseId} from '@/content/workSection';
import {CommerceCenterFigure} from './figures/CommerceCenterFigure';
import {EmailFigure} from './figures/EmailFigure';
import {JarvisFigure} from './figures/JarvisFigure';

const FIGURE_OF: Record<WorkCaseId, ComponentType<{label: string}>> = {
  [WorkCaseId.App]: JarvisFigure,
  [WorkCaseId.Systems]: EmailFigure,
  [WorkCaseId.Platform]: CommerceCenterFigure,
};

interface CaseFigureProps {
  caseId: WorkCaseId;
  /** What the figure shows, for a reader who can't see it */
  label: string;
}

/** A case's complexity figure: the one drawn for it. */
export const CaseFigure = ({caseId, label}: CaseFigureProps) => {
  const Figure = FIGURE_OF[caseId];
  return <Figure label={label} />;
};
