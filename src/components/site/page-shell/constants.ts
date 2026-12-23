/**
 * A section becomes current once its start passes this line, a fraction of
 * the window's height from its top (the upper half, spec R1).
 */
export const CURRENT_SECTION_LINE = 0.45;

/** Within this many pixels of the bottom, the page counts as at the bottom. */
export const BOTTOM_SLACK_PX = 2;

/** The gap between a dot and its name, in pixels */
export const RAIL_LABEL_OFFSET = 2;

/** The author's full name: the home page's tab, the end of every other page's, and a detail page's byline */
export const AUTHOR_NAME = 'Mars Chu';
/** A page's tab: its own title, then a dot and the author's full name (`%s` is the title) */
export const TAB_TITLE_TEMPLATE = `%s · ${AUTHOR_NAME}`;

/** The brand's accessible name */
export const BRAND_LABEL = 'Mars, back to top';

/** The home page's address, where another page's brand leads */
export const HOME_PATH = '/';
/** The brand's accessible name on another page, where it leads to the home page */
export const HOME_LINK_LABEL = 'Mars, home page';

/** The accessible names of the header's links and of the rail */
export const HEADER_NAV_LABEL = 'Sections';
export const RAIL_LABEL = 'Page progress';
