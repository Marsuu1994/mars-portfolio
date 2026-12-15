import type {Drawing} from './drawings';

/**
 * An article's body, as a list of blocks from top to bottom
 * (design/specs/product-case-page.md). A paragraph's or a list item's text
 * may set words in `code` between backticks and in **bold** between double
 * asterisks.
 */

export enum ArticleBlockKind {
  Paragraph = 'paragraph',
  Heading = 'heading',
  Figure = 'figure',
  Picture = 'picture',
  Quote = 'quote',
  List = 'list',
  Code = 'code',
}

interface ParagraphBlock {
  kind: ArticleBlockKind.Paragraph;
  text: string;
}

/** A heading that starts a part of the article */
interface HeadingBlock {
  kind: ArticleBlockKind.Heading;
  text: string;
}

/** One of the site's drawings, with its caption under it */
interface FigureBlock {
  kind: ArticleBlockKind.Figure;
  drawing: Drawing;
  /** What the drawing shows, for a reader who can't see it */
  label: string;
  caption: string;
}

/** A photo or a screenshot from `public/`, with its caption under it */
interface PictureBlock {
  kind: ArticleBlockKind.Picture;
  src: string;
  /** Its size in pixels */
  width: number;
  height: number;
  /** What it shows, for a reader who can't see it */
  alt: string;
  caption: string;
}

/** A line pulled out of the text and set apart */
interface QuoteBlock {
  kind: ArticleBlockKind.Quote;
  text: string;
}

interface ListBlock {
  kind: ArticleBlockKind.List;
  items: readonly string[];
}

/** Lines of code or of a file, as they are, with a note on what they are */
interface CodeBlock {
  kind: ArticleBlockKind.Code;
  /** What the lines are, such as a file's name, shown above them */
  note: string;
  code: string;
}

export type ArticleBlock =
  | ParagraphBlock
  | HeadingBlock
  | FigureBlock
  | PictureBlock
  | QuoteBlock
  | ListBlock
  | CodeBlock;
