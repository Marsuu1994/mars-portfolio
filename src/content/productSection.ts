/**
 * The product section of the home page, Mars Workbench: its tagline, what
 * the demo's placeholder reads, and its four section cards, each holding the
 * cases its carousel shows (design/specs/product-section.md).
 *
 * Every case's title, description and drawing is a placeholder: the owner
 * writes each one, and decides what its drawing shows.
 */

export enum SectionCardId {
  Design = 'design',
  Engineering = 'engineering',
  Product = 'product',
  Future = 'future',
}

/** The drawings a case can show. All six are placeholder sketches for now. */
export enum CaseDrawing {
  BoardSheet = 'board-sheet',
  McpServer = 'mcp-server',
  BoardLoop = 'board-loop',
  OpenPaths = 'open-paths',
  StackedSheets = 'stacked-sheets',
  CrossedCircle = 'crossed-circle',
}

export interface ProductCase {
  title: string;
  /** Any length: the card cuts it at two lines */
  description: string;
  drawing: CaseDrawing;
  /** What the drawing shows, for a reader who can't see it */
  drawingLabel: string;
}

export interface SectionCard {
  id: SectionCardId;
  /** The card's name on its seal strip */
  name: string;
  /** In the order the carousel shows them, at most `MAX_CASES` */
  cases: readonly ProductCase[];
}

/** The most cases a section card holds (spec R5) */
export const MAX_CASES = 3;

export const PRODUCT_TAGLINE =
  'A productivity tool and gift I built for myself';

/** What the demo's placeholder reads until the demo is designed (#21) */
export const DEMO_PLACEHOLDER_LABEL = 'Demo';

const SHORT_DESCRIPTION = '[Mars: one-line description of this case]';
/** Long enough to be cut: it shows that every case keeps the card's height. */
const LONG_DESCRIPTION =
  '[Mars: a longer description of this case, to show the limit. Past two lines it is cut with an ellipsis, so every case keeps the same card height]';

/** A placeholder case: its number in the card, and the stand-ins it shows. */
const placeholderCase = (
  number: number,
  description: string,
  drawing: CaseDrawing,
  drawingLabel: string,
): ProductCase => ({
  title: `[Mars: case ${number} title]`,
  description,
  drawing,
  drawingLabel: `Placeholder sketch: ${drawingLabel}`,
});

/**
 * A placeholder card's cases: a first case with a sketch of its own, then
 * two with neutral shapes, so a change of case shows. The first and the
 * third take the first description, the second the other, so a card shows
 * both a short description and one long enough to be cut.
 */
const placeholderCases = (
  firstDrawing: CaseDrawing,
  firstDrawingLabel: string,
  [firstDescription, secondDescription]: readonly [string, string],
): readonly ProductCase[] => [
  placeholderCase(1, firstDescription, firstDrawing, firstDrawingLabel),
  placeholderCase(2, secondDescription, CaseDrawing.StackedSheets, 'case 2'),
  placeholderCase(3, firstDescription, CaseDrawing.CrossedCircle, 'case 3'),
];

const SHORT_FIRST = [SHORT_DESCRIPTION, LONG_DESCRIPTION] as const;
const LONG_FIRST = [LONG_DESCRIPTION, SHORT_DESCRIPTION] as const;

/** The four section cards, in the order the section shows them. */
export const SECTION_CARDS: readonly SectionCard[] = [
  {
    id: SectionCardId.Design,
    name: 'Design',
    cases: placeholderCases(
      CaseDrawing.BoardSheet,
      'a sheet laid over a kanban board',
      SHORT_FIRST,
    ),
  },
  {
    id: SectionCardId.Engineering,
    name: 'Engineering',
    cases: placeholderCases(
      CaseDrawing.McpServer,
      'Claude and the board both talk to one MCP server',
      LONG_FIRST,
    ),
  },
  {
    id: SectionCardId.Product,
    name: 'Product',
    cases: placeholderCases(
      CaseDrawing.BoardLoop,
      'a loop drawn around the board',
      SHORT_FIRST,
    ),
  },
  {
    id: SectionCardId.Future,
    name: 'Future',
    cases: placeholderCases(
      CaseDrawing.OpenPaths,
      'one path branching into open options',
      LONG_FIRST,
    ),
  },
];
