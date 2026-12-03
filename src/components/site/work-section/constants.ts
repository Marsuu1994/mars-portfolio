import type {CSSProperties} from 'react';
import {WorkCaseId} from '@/content/workSection';

/**
 * Each case's box width, in percent of the section's content: growing from
 * the App to the Platform, more on desktop than on a phone (spec SEC-3).
 */
const BOX_WIDTH_PERCENT: Record<WorkCaseId, {desktop: number; phone: number}> =
  {
    [WorkCaseId.App]: {desktop: 64, phone: 86},
    [WorkCaseId.Systems]: {desktop: 82, phone: 93},
    [WorkCaseId.Platform]: {desktop: 100, phone: 100},
  };

/**
 * A case's widths as the CSS variables `--box-width` and
 * `--box-width-phone`: its box takes them, and on desktop, where the boxes
 * line up on the left, the level arrow below it takes `--box-width` to sit
 * under the box's middle. On a phone the boxes are centred, and so is the arrow.
 */
export const boxWidthStyle = (caseId: WorkCaseId) => {
  const {desktop, phone} = BOX_WIDTH_PERCENT[caseId];
  return {
    '--box-width': `${desktop}%`,
    '--box-width-phone': `${phone}%`,
  } as CSSProperties;
};
