/**
 * The product section of the home page, Mars Workbench: its tagline, the demo
 * video with its caption, and its four section cards, each holding the cases
 * its carousel shows (design/specs/product-section.md).
 *
 * The owner writes each case's title, description and drawing. The Design
 * card's first case is written; every other case is still a placeholder.
 */

export enum SectionCardId {
  Design = 'design',
  Engineering = 'engineering',
  Product = 'product',
  Future = 'future',
}

/**
 * The drawings a case can show: the agentic workflow is finished, the other
 * five are placeholder sketches.
 */
export enum CaseDrawing {
  AgenticWorkflow = 'agentic-workflow',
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
 * A placeholder card's second and third cases, with neutral shapes so a
 * change of case shows. The third takes the first description, the second
 * the other, so a card shows both a short description and one long enough
 * to be cut.
 */
const laterPlaceholderCases = ([firstDescription, secondDescription]: readonly [
  string,
  string,
]): readonly ProductCase[] => [
  placeholderCase(2, secondDescription, CaseDrawing.StackedSheets, 'case 2'),
  placeholderCase(3, firstDescription, CaseDrawing.CrossedCircle, 'case 3'),
];

/** A placeholder card's cases: a first case with a sketch of its own, then two neutral ones. */
const placeholderCases = (
  firstDrawing: CaseDrawing,
  firstDrawingLabel: string,
  descriptions: readonly [string, string],
): readonly ProductCase[] => [
  placeholderCase(1, descriptions[0], firstDrawing, firstDrawingLabel),
  ...laterPlaceholderCases(descriptions),
];

/** The Design card's first case, as the owner wrote it */
const AGENTIC_WORKFLOW_CASE: ProductCase = {
  title: 'Autobiographical Agentic Workflow',
  description:
    'One user, two hats, builder and user, in a loop of iteration and reflection.',
  drawing: CaseDrawing.AgenticWorkflow,
  drawingLabel:
    'A triangle of me, the Mars Workbench app and Claude, split into a user half and a builder half. With my user hat I use the app daily; with my builder hat I instruct Claude, and Claude ships a new iteration of the app. Below me, a loop of reflecting and observing turns pain points and new ideas into the next instruction.',
};

const SHORT_FIRST = [SHORT_DESCRIPTION, LONG_DESCRIPTION] as const;
const LONG_FIRST = [LONG_DESCRIPTION, SHORT_DESCRIPTION] as const;

/** The four section cards, in the order the section shows them. */
export const SECTION_CARDS: readonly SectionCard[] = [
  {
    id: SectionCardId.Design,
    name: 'Design',
    cases: [AGENTIC_WORKFLOW_CASE, ...laterPlaceholderCases(SHORT_FIRST)],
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
