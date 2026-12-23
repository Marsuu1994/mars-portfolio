import type {CSSProperties} from 'react';
import type {WorkCaseId} from '@/content/workSection';
import {stageDesktopShare} from '../work-section/constants';

/**
 * The width the home page's sections leave for their boxes on desktop: the
 * sheet (`sheet-column` in globals.css) less its 56px padding on each side
 */
const SECTION_WIDTH = 'max(560px, 100vw * 2 / 3) - 112px';
/** The gap between two cards in a row, from 1440px up (`BoxGrid`, `BoxCarousel`) */
const CARD_GAP = '14px';
/** A box's border, 1px on either side of its drawing */
const BOX_BORDER = '2px';
/** The hero's frame around the drawing: 20px of padding and 1px of border on each side */
const HERO_FRAME = '42px';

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
