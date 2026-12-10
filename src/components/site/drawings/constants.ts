/** The canvas every placeholder sketch is drawn on, 4 wide to 3 tall */
export const SKETCH_CANVAS = {width: 400, height: 300} as const;

/**
 * The page a product case's finished drawing is drawn on, 4 wide to 3 tall:
 * larger than the sketch canvas, so its labels and icons are the same size in
 * every card
 */
export const CASE_DRAWING_PAGE = {width: 444, height: 333} as const;

/** The labels over the two halves of a Before-and-After figure */
export const BEFORE_LABEL = 'BEFORE';
export const AFTER_LABEL = 'AFTER';
