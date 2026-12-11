import type {CSSProperties} from 'react';

/** The link to the thing a display box tells about */
export const VIEW_MORE_LABEL = 'View more';
/** The banner that shows when the thing has no page of its own yet */
export const COMING_SOON_LABEL = 'Coming soon';
/** How long the banner shows before it goes by itself (display-box spec BOX-9) */
export const COMING_SOON_MS = 1300;

/** The peek's share of a carousel's picture width (display-box spec BOX-16) */
const PEEK_SHARE = 1 / 15;

/**
 * A carousel's `--peek`: how wide the strip of the neighbouring case's
 * drawing is. Each drawing takes the rest of the width.
 */
export const PEEK_STYLE = {'--peek': `${PEEK_SHARE * 100}%`} as CSSProperties;

/** The arrows' accessible names */
export const PREVIOUS_CASE_LABEL = 'Previous case';
export const NEXT_CASE_LABEL = 'Next case';

/** A box's accessible name when it holds more than one case: `Design cases` */
export const carouselLabel = (name: string) => `${name} cases`;
/** A drawing's group, by its place in the box: `Design, case 1 of 3` */
export const caseLabel = (name: string, number: number, caseCount: number) =>
  `${name}, case ${number} of ${caseCount}`;
