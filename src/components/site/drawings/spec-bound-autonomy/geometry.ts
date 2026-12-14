/**
 * Where the Spec-Bound Autonomy drawing's parts sit on the case drawing
 * canvas, for the parts that the drawing, its gates and its timeline all
 * measure from.
 */

/** The level line the harness, the join and PROD sit on */
export const MIDDLE_Y = 189;

/** The harness: its box, and its centre */
export const HARNESS_LEFT = 146;
export const HARNESS_RIGHT = 206;
export const HARNESS_X = (HARNESS_LEFT + HARNESS_RIGHT) / 2;
export const HARNESS_TOP = 159;
export const HARNESS_BOTTOM = 219;

/** Where the lines fork to the gates, and where they meet again before the join */
export const FORK_X = 226;
export const JOIN_BUS_X = 342;

/** A gate's box: its left and right edges, and its height */
export const GATE_LEFT = 240;
export const GATE_RIGHT = 328;
export const GATE_HEIGHT = 28;

/** The join: its centre and its radius */
export const JOIN_X = 362;
export const JOIN_RADIUS = 8;

/** Where the spec's arrow into the harness runs */
export const SPEC_ARROW_START = 116;
export const SPEC_ARROW_END = 142;

/** The way back, from the join along the bottom to just under the harness */
export const REDO_Y = 321;
export const REDO_TIP_Y = HARNESS_BOTTOM + 6;
export const REDO_PATH = `M${JOIN_X} ${MIDDLE_Y + JOIN_RADIUS}L${JOIN_X} ${REDO_Y}L${HARNESS_X} ${REDO_Y}L${HARNESS_X} ${REDO_TIP_Y}`;
export const REDO_PATH_LENGTH =
  REDO_Y -
  (MIDDLE_Y + JOIN_RADIUS) +
  (JOIN_X - HARNESS_X) +
  (REDO_Y - REDO_TIP_Y);

/** PROD, the Mars Workbench app: its icon's left edge and centre */
export const PROD_LEFT = 394;
export const PROD_X = 414;
/** The shipped build's way, from the join into the app */
export const SHIP_START = JOIN_X + JOIN_RADIUS;
export const SHIP_PATH_LENGTH = PROD_X - 10 - SHIP_START;
