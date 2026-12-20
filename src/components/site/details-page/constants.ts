import {classNames} from '@/components/ui/classNames';

/** The brand's accessible name on a detail page, where it leads to the home page */
export const DETAILS_BRAND_LABEL = 'Mars, home page';

/** Who wrote every detail page, and the letter on their avatar */
export const AUTHOR_NAME = 'Mars Chu';
export const AUTHOR_INITIAL = 'M';

/** How tall the hero drawing gets at most: on a phone, and on desktop */
export const HERO_CAP = 'drawing-cap-[60svh] sheet:drawing-cap-[70vh]';
/**
 * Room around the page: a home section's, but with the way back 10px below
 * the header (56px on desktop, 50px on a phone).
 */
export const DETAIL_ROOM = 'section-room pt-[66px]! max-phone:pt-[60px]!';
/** The words of the way back at the page's end, before the section's name */
export const BACK_TO = 'Back to';
/** The one column the head, the hero and more from share (spec PG-2) */
export const DETAIL_COLUMN = 'mx-auto w-full max-w-[680px]';

/**
 * A drawing's frame under more from: one height for every drawing, the
 * drawing capped at that height less the frame's 8px padding on each side.
 * On desktop 136px, on a phone 88px.
 */
export const MORE_FRAME = classNames(
  'h-[136px] p-2 drawing-cap-[120px]',
  'max-phone:h-[88px] max-phone:drawing-cap-[72px]',
);
