import type {CSSProperties} from 'react';
import {WorkCaseId} from '@/content/workSection';

/** The two layouts the section has: desktop, and a phone below the phone breakpoint */
export enum Screen {
  Desktop = 'desktop',
  Phone = 'phone',
}

/**
 * Each case's box width, in percent of the section's content: growing from
 * the App to the Platform, more on desktop than on a phone (spec SEC-6).
 */
const BOX_WIDTH_PERCENT: Record<WorkCaseId, Record<Screen, number>> = {
  [WorkCaseId.App]: {[Screen.Desktop]: 64, [Screen.Phone]: 72},
  [WorkCaseId.Systems]: {[Screen.Desktop]: 82, [Screen.Phone]: 86},
  [WorkCaseId.Platform]: {[Screen.Desktop]: 100, [Screen.Phone]: 100},
};

/** A case's box width on one screen, in percent of the section's content */
export const boxWidthPercent = (caseId: WorkCaseId, screen: Screen) =>
  BOX_WIDTH_PERCENT[caseId][screen];

/** A case's widths as the CSS variables `--box-width` and `--box-width-phone`, which its box takes */
export const boxWidthStyle = (caseId: WorkCaseId) =>
  ({
    '--box-width': `${boxWidthPercent(caseId, Screen.Desktop)}%`,
    '--box-width-phone': `${boxWidthPercent(caseId, Screen.Phone)}%`,
  }) as CSSProperties;

/**
 * The zoom lines' drawing: as wide as the section's content in percent, and
 * as tall as the 44px gap between two boxes.
 */
export const ZOOM_LINES_VIEW_WIDTH = 100;
export const ZOOM_LINES_HEIGHT = 44;
