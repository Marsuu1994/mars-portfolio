import type {DisplayCase} from './displayCase';
import {Drawing} from './drawings';

/**
 * The product section of the home page, Mars Workbench: its tagline, the demo
 * video with its caption, and its four section cards, each holding the cases
 * its carousel shows (design/specs/product-section.md).
 *
 * A case not written yet shows a placeholder drawing and text.
 */

export enum SectionCardId {
  Design = 'design',
  Engineering = 'engineering',
  Product = 'product',
  Future = 'future',
}

export interface SectionCard {
  id: SectionCardId;
  /** The card's name on its seal strip */
  name: string;
  /** In the order the carousel shows them: at most three (spec R6) */
  cases: readonly DisplayCase[];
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
  drawing: Drawing,
  drawingLabel: string,
): DisplayCase => ({
  title: `[Mars: case ${number} title]`,
  description,
  drawing,
  drawingLabel: `Placeholder sketch: ${drawingLabel}`,
});

/** The Design card's first case, as the owner wrote it */
const AGENTIC_WORKFLOW_CASE: DisplayCase = {
  title: 'Autobiographical Agentic Workflow',
  description:
    'One user, two hats, builder and user, in a loop of iteration and reflection.',
  drawing: Drawing.AgenticWorkflow,
  drawingLabel:
    'A triangle of me, the Mars Workbench app and Claude, split into a user half and a builder half. With my user hat I use the app daily; with my builder hat I instruct Claude, and Claude ships a new iteration of the app. Below me, a loop of reflecting and observing turns pain points and new ideas into the next instruction.',
};

/** The Engineering card's first case, as the owner decided it */
const SPEC_BOUND_AUTONOMY_CASE: DisplayCase = {
  title: 'Spec-Bound Autonomy',
  description:
    'The spec is the contract between me and the agent, and parallel tests enforce it before anything ships.',
  drawing: Drawing.SpecBoundAutonomy,
  drawingLabel:
    'I write the spec onto a stone stele: ID-1, tap a card to mark it done; ID-2, a done card flies into today’s ring; then ID-3 and ID-4. The spec goes into the harness, where Claude builds from it. The harness sends the build to four test gates at once, each checking one spec item behind a lock: unit ID-1, component ID-2, integration ID-3 and end to end ID-4. A lock opens only when its test passes. The first time, the integration test fails: its lock stays shut, and the build goes back to the harness to redo. The second time all four pass, and the build ships to prod, the Mars Workbench app.',
};

/** The Product card's first case, as the owner decided it */
const MCP_PLANNER_CASE: DisplayCase = {
  title: 'MCP-Assisted Weekly Planner and Tracker',
  description:
    'Bring your own AI, discuss the weekly plan, and track it on the app.',
  drawing: Drawing.McpPlanner,
  drawingLabel:
    'Two halves, Planning and Tracking. On the left, an even triangle: I discuss my week with my AI client, a chat window that could be Claude, ChatGPT or Gemini, and it settles the plan onto the Mars Workbench app over MCP; a dashed line from me to the app says I can still plan by hand. On the right, the app’s board with the week on it.',
};

/** The Future card's first case, as the owner decided it */
const FUTURE_DIRECTIONS_CASE: DisplayCase = {
  title: 'Where should the app go?',
  description:
    'Lots of small ideas and four directions I’m interested in exploring next',
  drawing: Drawing.FutureDirections,
  drawingLabel:
    'The Mars Workbench app icon in the middle, with faint lines out to many small ideas and firm lines out to four directions: frictionless tracking, emotion measurement, a wearable, and an AI coach drawn as a kind elder',
};

/**
 * The four section cards, in the order the section shows them, each with its
 * cases in the order its carousel shows them. A card's placeholder cases mix
 * the short description and the long one, so every card shows both.
 */
export const SECTION_CARDS: readonly SectionCard[] = [
  {
    id: SectionCardId.Design,
    name: 'Design',
    cases: [
      AGENTIC_WORKFLOW_CASE,
      placeholderCase(2, LONG_DESCRIPTION, Drawing.StackedSheets, 'case 2'),
      placeholderCase(3, SHORT_DESCRIPTION, Drawing.CrossedCircle, 'case 3'),
    ],
  },
  {
    id: SectionCardId.Engineering,
    name: 'Engineering',
    cases: [
      SPEC_BOUND_AUTONOMY_CASE,
      placeholderCase(2, SHORT_DESCRIPTION, Drawing.StackedSheets, 'case 2'),
      placeholderCase(3, LONG_DESCRIPTION, Drawing.CrossedCircle, 'case 3'),
    ],
  },
  {
    id: SectionCardId.Product,
    name: 'Product',
    cases: [
      MCP_PLANNER_CASE,
      placeholderCase(2, LONG_DESCRIPTION, Drawing.StackedSheets, 'case 2'),
      placeholderCase(3, SHORT_DESCRIPTION, Drawing.CrossedCircle, 'case 3'),
    ],
  },
  {
    id: SectionCardId.Future,
    name: 'Future',
    cases: [
      FUTURE_DIRECTIONS_CASE,
      placeholderCase(2, SHORT_DESCRIPTION, Drawing.StackedSheets, 'case 2'),
      placeholderCase(3, LONG_DESCRIPTION, Drawing.CrossedCircle, 'case 3'),
    ],
  },
];
