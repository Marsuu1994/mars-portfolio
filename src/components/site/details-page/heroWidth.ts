import type {CSSProperties} from 'react';
import type {WorkCaseId} from '@/content/workSection';
import {stageDesktopShare} from '../work-section/constants';
import {BOX_BORDER, CARD_GAP, HERO_FRAME, SECTION_WIDTH} from './constants';

/**
 * The hero frame's size on the home page, as the CSS variables HERO_WIDTH
 * reads (spec PG-4): as wide as the case's drawing in its box, plus the
 * frame. A Work stage's box takes its share of the section; a card or a
 * project's box takes the whole width, or half less the gap from 1440px up.
 */
export const heroWidthStyle = (stage: WorkCaseId | undefined) => {
  if (stage !== undefined) {
    const width = `calc((${SECTION_WIDTH}) * ${stageDesktopShare(stage)} - ${BOX_BORDER} + ${HERO_FRAME})`;
    return {'--home-width': width, '--home-width-wide': width} as CSSProperties;
  }
  return {
    '--home-width': `calc(${SECTION_WIDTH} - ${BOX_BORDER} + ${HERO_FRAME})`,
    '--home-width-wide': `calc((${SECTION_WIDTH} - ${CARD_GAP}) / 2 - ${BOX_BORDER} + ${HERO_FRAME})`,
  } as CSSProperties;
};
