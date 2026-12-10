/** The canvas every placeholder sketch is drawn on, 4 wide to 3 tall */
export const SKETCH_CANVAS = {width: 400, height: 300} as const;

/**
 * The canvas a product case's decided drawing is drawn on, 444 by 333: 4 wide
 * to 3 tall like the sketch canvas, but larger, so every decided drawing's
 * labels and icons are the same size on its card
 */
export const CASE_DRAWING_CANVAS = {width: 444, height: 333} as const;

/** The labels over the two halves of a Before-and-After figure */
export const BEFORE_LABEL = 'BEFORE';
export const AFTER_LABEL = 'AFTER';
