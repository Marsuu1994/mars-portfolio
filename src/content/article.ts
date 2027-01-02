import type {Drawing} from './drawings';

/**
 * A detail page's article, as a list of blocks from top to bottom
 * (`design/specs/details-page.md › Article`). A block's text may set words in
 * **bold**, in *italic* or as `code`, and may hold a link,
 * `[its words](its address)`, and one of About's role words, `{its words}`.
 */

export enum ArticleBlockKind {
  Paragraph = 'paragraph',
  Heading = 'heading',
  Quote = 'quote',
  List = 'list',
  Code = 'code',
  Table = 'table',
  Drawing = 'drawing',
  Picture = 'picture',
  Video = 'video',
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
  /** Whether the items are steps, in order, each with its number */
  numbered: boolean;
}

/** Lines of code, broken where they are written to */
interface CodeBlock {
  kind: ArticleBlockKind.Code;
  code: string;
  /** Words of the code to pick out in red */
  highlight: string;
}

/** Rows of cells under a row that names their columns */
export interface TableBlock {
  kind: ArticleBlockKind.Table;
  columns: readonly string[];
  /** Each row's cells, one a column; the first names the row */
  rows: readonly (readonly string[])[];
}

/** One of the site's drawings */
interface DrawingBlock {
  kind: ArticleBlockKind.Drawing;
  drawing: Drawing;
  /** What the drawing shows, for a reader who can't see it */
  label: string;
  caption?: string;
}

/** A screenshot or a photo from `public/`, with its caption under it when it has one */
export interface PictureBlock {
  kind: ArticleBlockKind.Picture;
  src: string;
  /** Its size in pixels */
  width: number;
  height: number;
  /** What it shows, for a reader who can't see it */
  label: string;
  caption?: string;
}

/** A video from YouTube, with its caption under it */
export interface VideoBlock {
  kind: ArticleBlockKind.Video;
  /** Its id, the last part of its address on YouTube */
  youtubeId: string;
  /** What it is, for a reader who can't see it */
  label: string;
  caption: string;
}

export type ArticleBlock =
  | TextBlock
  | ListBlock
  | CodeBlock
  | TableBlock
  | DrawingBlock
  | PictureBlock
  | VideoBlock;

export interface Article {
  body: readonly ArticleBlock[];
  /** The sources the body cites, in APA style; none when it cites none */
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
  numbered: false,
});
/** A list of steps, in order */
export const steps = (...items: string[]): ArticleBlock => ({
  kind: ArticleBlockKind.List,
  items,
  numbered: true,
});
