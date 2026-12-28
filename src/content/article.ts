import type {Drawing} from './drawings';

/**
 * A detail page's article, as a list of blocks from top to bottom
 * (`design/specs/details-page.md › Article`). A block's text may set words in
 * **bold** or in *italic*, and may hold a link, `[its words](its address)`.
 */

export enum ArticleBlockKind {
  Paragraph = 'paragraph',
  Heading = 'heading',
  Quote = 'quote',
  List = 'list',
  Drawing = 'drawing',
  Picture = 'picture',
}

interface TextBlock {
  kind:
    | ArticleBlockKind.Paragraph
    | ArticleBlockKind.Heading
    | ArticleBlockKind.Quote;
  text: string;
}

interface ListBlock {
  kind: ArticleBlockKind.List;
  items: readonly string[];
}

/** One of the site's drawings */
interface DrawingBlock {
  kind: ArticleBlockKind.Drawing;
  drawing: Drawing;
  /** What the drawing shows, for a reader who can't see it */
  label: string;
}

/** A screenshot or a photo from `public/`, with its caption under it */
export interface PictureBlock {
  kind: ArticleBlockKind.Picture;
  src: string;
  /** Its size in pixels */
  width: number;
  height: number;
  /** What it shows, for a reader who can't see it */
  label: string;
  caption: string;
}

export type ArticleBlock = TextBlock | ListBlock | DrawingBlock | PictureBlock;

export interface Article {
  body: readonly ArticleBlock[];
  /** The sources the body cites, in APA style */
  references: readonly string[];
}

/** Short builders, so an article's file reads as its text */
export const paragraph = (text: string): ArticleBlock => ({
  kind: ArticleBlockKind.Paragraph,
  text,
});
export const heading = (text: string): ArticleBlock => ({
  kind: ArticleBlockKind.Heading,
  text,
});
export const quote = (text: string): ArticleBlock => ({
  kind: ArticleBlockKind.Quote,
  text,
});
export const list = (...items: string[]): ArticleBlock => ({
  kind: ArticleBlockKind.List,
  items,
});
