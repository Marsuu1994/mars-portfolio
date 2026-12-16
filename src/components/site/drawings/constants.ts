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

/**
 * The SVG filter that draws the gold halo on every firm line: the id the
 * `line-glow` utility in `globals.css` names it by
 */
export const LINE_GLOW_FILTER_ID = 'line-glow';

/**
 * The halo's two shadows, each a blur's standard deviation in the drawing's
 * own units: the same number a CSS `drop-shadow()` takes, whose blur length
 * is a standard deviation too, not twice one as a `box-shadow`'s is
 */
export const LINE_GLOW_INNER_BLUR = 1.2;
export const LINE_GLOW_OUTER_BLUR = 3.5;

/**
 * Where the halo may be drawn, in a drawing's own units: every canvas and
 * every moving part's small SVG, which runs from -52 to 720, with room for
 * the outer shadow to fade around a shape on its edge. It is a fixed box,
 * not one around each shape, since a straight line's box has no height,
 * and a filter sized to that would draw nothing.
 */
export const LINE_GLOW_REGION = {
  x: -100,
  y: -100,
  width: 1000,
  height: 1000,
} as const;
