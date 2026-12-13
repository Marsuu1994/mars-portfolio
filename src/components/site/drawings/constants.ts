/** The canvas every placeholder sketch is drawn on, 4 wide to 3 tall */
export const SKETCH_CANVAS = {width: 400, height: 300} as const;

/** The canvas every decided case drawing shares, so their labels and icons show at the same size */
export const CASE_DRAWING_CANVAS = {width: 444, height: 333} as const;

/** The labels over the two halves of a Before-and-After figure */
export const BEFORE_LABEL = 'BEFORE';
export const AFTER_LABEL = 'AFTER';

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
