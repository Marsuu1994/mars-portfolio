/**
 * The product section of the home page, Mars Workbench: its tagline, the demo
 * video with its caption, and its four section cards, each holding the cases
 * its carousel shows (design/specs/product-section.md).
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
  /** In the order the carousel shows them: at most three (spec R5) */
  cases: readonly ProductCase[];
}

export const PRODUCT_TAGLINE =
  'A productivity tool and gift I built for myself';

/**
 * The demo video's two versions: the desktop one, a laptop and a phone side by
 * side, and the mobile one, the phone alone. Both are rendered by the private
 * mars-video repository and published as its releases.
 */
export enum DemoVersion {
  Desktop = 'desktop',
  Mobile = 'mobile',
}

export interface DemoVideoFiles {
  /** The MP4, in `public/` */
  video: string;
  /** The picture it shows before it plays: the moment the plan lands on the board */
  poster: string;
  /** What the video shows, for a reader who can't see it */
  label: string;
}

export interface ProductDemo {
  videos: Record<DemoVersion, DemoVideoFiles>;
  /** The line under the video, saying how it was made */
  caption: string;
}

/** The videos are mars-video's release v1.0.0. */
export const PRODUCT_DEMO: ProductDemo = {
  videos: {
    [DemoVersion.Desktop]: {
      video: '/workbench-demo-desktop.mp4',
      poster: '/workbench-demo-desktop-poster.webp',
      label: 'Demo video: planning a week with Claude, on a laptop and a phone',
    },
    [DemoVersion.Mobile]: {
      video: '/workbench-demo-mobile.mp4',
      poster: '/workbench-demo-mobile-poster.webp',
      label: 'Demo video: planning a week with Claude, on a phone',
    },
  },
  caption:
    '*Product demo with real data, the Claude chat is translated into English and trimmed for speed',
};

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
