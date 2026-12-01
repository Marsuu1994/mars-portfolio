/**
 * A section becomes current once its start passes this line, a fraction of
 * the window's height from its top (the upper half, spec R1).
 */
export const CURRENT_SECTION_LINE = 0.45;

/** Within this many pixels of the bottom, the page counts as at the bottom. */
export const BOTTOM_SLACK_PX = 2;

/** The gap between a dot and its name, in pixels */
export const RAIL_LABEL_OFFSET = 2;

/** The brand's accessible name */
export const BRAND_LABEL = 'Mars, back to top';
export const BRAND_NAME = 'Mars';

/** The accessible names of the header's links and of the rail */
export const HEADER_NAV_LABEL = 'Sections';
export const RAIL_LABEL = 'Page progress';

/** The red keyboard-focus ring the header's links and the rail's dots share */
export const FOCUS_RING =
  'focus-visible:rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent';
