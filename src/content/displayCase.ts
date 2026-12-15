import type {Drawing} from './drawings';

/**
 * One thing a display box tells about: its drawing, its title and its
 * description (design/specs/common/display-box.md). A box holds one case or
 * more.
 */
export interface DisplayCase {
  title: string;
  /** Any length: the box cuts it at two lines */
  description: string;
  drawing: Drawing;
  /** What the drawing shows, for a reader who can't see it */
  drawingLabel: string;
  /** The thing's own page, once it has one; until then View more shows the Coming soon banner */
  href?: string;
}
