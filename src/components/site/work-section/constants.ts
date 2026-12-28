import type {CSSProperties} from 'react';
import {classNames} from '@/components/ui/classNames';
import {WorkCaseId} from '@/content/workSection';

/**
 * Each stage's width, in percent of the section's content: growing from the
 * first stage to the last, more on desktop than on a phone (spec SEC-10).
 * The stage's head, its bio and its box all take it.
 */
const STAGE_WIDTH_PERCENT: Record<
  WorkCaseId,
  {desktop: number; phone: number}
> = {
  [WorkCaseId.App]: {desktop: 66, phone: 70},
  [WorkCaseId.Systems]: {desktop: 80, phone: 87},
  [WorkCaseId.Platform]: {desktop: 100, phone: 100},
};

/** How much of the section's width a stage's box takes on desktop, from 0 to 1 */
export const stageDesktopShare = (caseId: WorkCaseId) =>
  STAGE_WIDTH_PERCENT[caseId].desktop / 100;

/**
 * A stage's widths as the CSS variables `--box-width` and
 * `--box-width-phone`: the stage takes them, and so does the level arrow
 * below it, which sits under the middle of the stage's box on desktop.
 */
export const boxWidthStyle = (caseId: WorkCaseId) => {
  const {desktop, phone} = STAGE_WIDTH_PERCENT[caseId];
  return {
    '--box-width': `${desktop}%`,
    '--box-width-phone': `${phone}%`,
  } as CSSProperties;
};

/**
 * Small type, for what is measured or labelled: the years, a stage's months
 * and the Earlier label.
 */
export const SMALL_TYPE_CLASS_NAME = classNames(
  // Mono capitals in the muted ink
  'font-mono font-medium text-ink-muted uppercase',
  // 11px, spaced out; a little smaller on a phone
  'text-[11px] tracking-[0.12em] max-phone:text-[10px] max-phone:tracking-[0.1em]',
);

/** A bold name heading a block of words: a stage's role, an earlier job's company */
export const NAME_CLASS_NAME = classNames(
  'font-semibold tracking-[-0.005em] text-ink',
  // 17px, a little smaller on a phone
  'text-[17px] max-phone:text-[15.5px]',
);
