import type {Drawing} from './drawings';

/**
 * One thing a display box tells about: its drawing, its title and its
 * description (`design/specs/common/display-box.md`). A box holds one case or
 * more.
 */
export interface DisplayCase {
  /**
   * The last part of the case's detail page's address, `/details/<slug>`: from
   * the name of its box or its card's case, never from its title, so a title
   * can change without moving the page (design/specs/details-page.md)
   */
  slug: string;
  /** The day the case's detail page was last updated, `YYYY-MM-DD`: in its info line */
  updated: string;
  title: string;
  /** Any length: the box cuts it at two lines */
  description: string;
  drawing: Drawing;
  /** What the drawing shows, for a reader who can't see it */
  drawingLabel: string;
}
