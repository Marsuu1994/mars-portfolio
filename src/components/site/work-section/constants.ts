import type {CSSProperties} from 'react';
import {WorkCaseId} from '@/content/workSection';

/**
 * Each case's box width, in percent of the section's content: growing from
 * the App to the Platform, more on desktop than on a phone (spec SEC-6).
 */
const BOX_WIDTH_PERCENT: Record<WorkCaseId, {desktop: number; phone: number}> =
  {
    [WorkCaseId.App]: {desktop: 64, phone: 72},
    [WorkCaseId.Systems]: {desktop: 82, phone: 86},
    [WorkCaseId.Platform]: {desktop: 100, phone: 100},
  };

/** A case's box width on a phone, in percent of the section's content */
export const phoneBoxWidthPercent = (caseId: WorkCaseId) =>
  BOX_WIDTH_PERCENT[caseId].phone;

/**
 * A case's widths as the CSS variables `--box-width` and
 * `--box-width-phone`: its box takes them, and so does the level arrow
 * below it, which sits under the box's middle on desktop.
 */
export const boxWidthStyle = (caseId: WorkCaseId) => {
  const {desktop, phone} = BOX_WIDTH_PERCENT[caseId];
  return {
    '--box-width': `${desktop}%`,
    '--box-width-phone': `${phone}%`,
  } as CSSProperties;
};

/**
 * The zoom lines' drawing: as wide as the section's content in percent, and
 * as tall as the 44px gap between two boxes on a phone.
 */
export const ZOOM_LINES_VIEW_WIDTH = 100;
export const ZOOM_LINES_HEIGHT = 44;
