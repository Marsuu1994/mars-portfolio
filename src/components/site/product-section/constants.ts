import type {CSSProperties} from 'react';

/** The peek's share of the drawing area's width (spec DRAW-1) */
const PEEK_SHARE = 1 / 15;

/**
 * The drawing area's `--peek`: how wide the strip of the neighbouring case's
 * drawing is. Each drawing takes the rest of the width.
 */
export const PEEK_STYLE = {'--peek': `${PEEK_SHARE * 100}%`} as CSSProperties;

/** The arrows' accessible names */
export const PREVIOUS_CASE_LABEL = 'Previous case';
export const NEXT_CASE_LABEL = 'Next case';

/** A card's accessible name: `Design cases` */
export const cardLabel = (name: string) => `${name} cases`;
/** A drawing's group, by its place in the card: `Design, case 1 of 3` */
export const caseLabel = (name: string, number: number, caseCount: number) =>
  `${name}, case ${number} of ${caseCount}`;
