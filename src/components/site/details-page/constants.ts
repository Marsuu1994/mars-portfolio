import {classNames} from '@/components/ui/classNames';

/** How tall the hero drawing gets at most: on a phone, and on desktop (spec PG-4-3) */
export const HERO_CAP = 'drawing-cap-[60svh] sheet:drawing-cap-[70vh]';
/**
 * Room around the page: a home section's, but with the hero 10px below the
 * header (56px on desktop, 50px on a phone).
 */
export const DETAIL_ROOM = 'section-room pt-[66px]! max-phone:pt-[60px]!';
/** The words of the way back at the page's end, before the section's name */
export const BACK_TO = 'Back to';
/** The frame around a drawing, a picture or a block of code in an article: a hairline and soft corners, on the card's paper, as the hero's */
export const ARTICLE_FRAME =
  'overflow-hidden rounded-md border border-hairline bg-card';
/** The heading over the sources an article cites */
export const REFERENCES_HEADING = 'Reference';
/** How wide a picture in an article shows: the column's width, or a phone's screen */
export const PICTURE_SIZES = '(max-width: 680px) 100vw, 680px';
/** The column the head, the article and more from share (spec PG-2) */
export const DETAIL_COLUMN = 'mx-auto w-full max-w-[680px]';

/**
 * The hero's width (spec PG-4). On a phone it is the column's. On desktop it
 * is its size on the home page, held between the column and one and a half
 * columns, and never past the sheet's margins (`100%`). The size on the home
 * page comes in as `--home-width`, and as `--home-width-wide` from 1440px up
 * (heroWidth.ts).
 */
export const HERO_WIDTH = classNames(
  // A phone: the column
  DETAIL_COLUMN,
  // Desktop: the size on the home page, between 680px and 1020px, within the sheet
  'sheet:max-w-none sheet:w-[clamp(min(680px,100%),var(--home-width),min(1020px,100%))]',
  // From 1440px up, where cards sit two to a row on the home page
  'wide:w-[clamp(min(680px,100%),var(--home-width-wide),min(1020px,100%))]',
);

/**
 * A drawing's frame under more from: one height for every drawing, the
 * drawing capped at that height less the frame's 8px padding on each side.
 * On desktop 136px, on a phone 88px.
 */
export const MORE_FRAME = classNames(
  'h-[136px] p-2 drawing-cap-[120px]',
  'max-phone:h-[88px] max-phone:drawing-cap-[72px]',
);

/* The home page's layout on desktop, which the hero's width follows (`heroWidth.ts`, spec PG-4) */

/** The width the home page's sections leave for their boxes on desktop: the sheet less the room on either side (globals.css) */
export const SECTION_WIDTH = 'var(--sheet-width) - 2 * var(--sheet-padding)';
/** The gap between two cards in a row, from 1440px up (`--box-gap` in globals.css, `BoxGrid`) */
export const CARD_GAP = 'var(--box-gap)';
/** A box's border, 1px on either side of its drawing */
export const BOX_BORDER = '2px';
/** The hero's frame around the drawing: 20px of padding and 1px of border on each side */
export const HERO_FRAME = '42px';

/* An article's YouTube videos */

const YOUTUBE_COVERS = 'https://i.ytimg.com/vi';
/** A video's covers, best first: YouTube keeps the large one only for some videos */
export const youtubeCovers = (id: string) => [
  `${YOUTUBE_COVERS}/${id}/maxresdefault.jpg`,
  `${YOUTUBE_COVERS}/${id}/hqdefault.jpg`,
];
/** A video's player, which starts playing as soon as it loads, from YouTube's address that keeps no cookies until it plays */
export const youtubePlayer = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
