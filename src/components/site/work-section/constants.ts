import {WorkCaseId} from '@/content/workSection';

/**
 * Each case's box width, as a share of the section's content: growing from
 * the App to the Platform, more on desktop than on a phone (spec SEC-3).
 */
export const BOX_WIDTH_CLASS_NAME: Record<WorkCaseId, string> = {
  [WorkCaseId.App]: 'w-[64%] max-phone:w-[86%]',
  [WorkCaseId.Systems]: 'w-[82%] max-phone:w-[93%]',
  [WorkCaseId.Platform]: 'w-full',
};

/**
 * Where the level arrow below a box sits: under the middle of that box,
 * half its width from the left, less half the arrow's own 12px.
 */
export const LEVEL_ARROW_PLACE_CLASS_NAME: Record<WorkCaseId, string> = {
  [WorkCaseId.App]: 'ml-[calc(32%-6px)] max-phone:ml-[calc(43%-6px)]',
  [WorkCaseId.Systems]: 'ml-[calc(41%-6px)] max-phone:ml-[calc(46.5%-6px)]',
  [WorkCaseId.Platform]: '',
};
