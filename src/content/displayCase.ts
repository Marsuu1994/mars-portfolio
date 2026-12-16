import type {Drawing} from './drawings';
import {type SectionId, casePath} from './sections';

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

/** A case with a page of its own (design/specs/case-page.md) */
export interface PageCase<Slug extends string = string> extends DisplayCase {
  /** The last part of its page's address */
  slug: Slug;
  href: string;
}

/** A case of a section, with its page's address, from its slug */
export const pageCaseOf = <Slug extends string>(
  section: SectionId,
  slug: Slug,
  displayCase: DisplayCase,
): PageCase<Slug> => ({...displayCase, slug, href: casePath(section, slug)});
