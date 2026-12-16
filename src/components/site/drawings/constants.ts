/** The canvas the Mars Portfolio and Lets Cook drawings are drawn on, 4 wide to 3 tall: smaller than the case drawings' */
export const COMPACT_DRAWING_CANVAS = {width: 400, height: 300} as const;

/** The canvas every decided case drawing shares, so their labels and icons show at the same size */
export const CASE_DRAWING_CANVAS = {width: 444, height: 333} as const;

/** The case drawing canvas as a box, for the parts laid over it */
export const CASE_DRAWING_BOX = {x: 0, y: 0, ...CASE_DRAWING_CANVAS} as const;

/** The labels over the two halves of a Before-and-After figure */
export const BEFORE_LABEL = 'BEFORE';
export const AFTER_LABEL = 'AFTER';

/**
 * How much of a moving drawing has to be in the window for it to play: it
 * starts, and goes on after a pause, once this share is in, and pauses when
 * less is
 */
export const PLAY_IN_VIEW_SHARE = 0.5;

/** The data attribute a moving part's motions are written in, for the player to play */
export const MOTION_DATA_ATTRIBUTE = 'data-motion';

/**
 * The painting in Diary to Paint's picture: a photo in `public/`, its size in
 * pixels, and the widest it shows, in CSS pixels, so the image optimizer
 * sends no more than a 2x screen needs
 */
export const DIARY_PAINTING = {
  src: '/diary-to-paint-painting.jpg',
  width: 720,
  height: 1456,
  shownWidth: 256,
} as const;
