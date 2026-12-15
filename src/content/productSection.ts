import type {DisplayCase} from './displayCase';
import {Drawing} from './drawings';
import {HOME_PATH, SectionId} from './sections';

/**
 * The product section of the home page, Mars Workbench: its tagline, the demo
 * video with its caption, and its four section cards, each holding its cases
 * (design/specs/product-section.md). Each case has a page of its own, its
 * article (design/specs/product-case-page.md), whose body is in
 * `productArticles.ts`.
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

/** Each product case's page, by the last part of its address */
export enum ProductCaseSlug {
  AgenticWorkflow = 'agentic-workflow',
  SpecBoundAutonomy = 'spec-bound-autonomy',
  McpPlanner = 'mcp-planner',
  FutureDirections = 'future-directions',
}

/** A product case: what its card shows, and its page */
export interface ProductCase extends DisplayCase {
  slug: ProductCaseSlug;
  href: string;
}

/** A section card whose cases each have their page */
interface ProductCard extends SectionCard {
  cases: readonly ProductCase[];
}

/** Where every product case's page is: under the home page, named for the section */
const PRODUCT_CASE_ROUTE = `${HOME_PATH}/${SectionId.Workbench}`;

/** A product case's page: its address, from its slug */
export const productCasePath = (slug: ProductCaseSlug) =>
  `${PRODUCT_CASE_ROUTE}/${slug}`;

/** A product case, with its page's address */
const productCase = (
  slug: ProductCaseSlug,
  displayCase: DisplayCase,
): ProductCase => ({...displayCase, slug, href: productCasePath(slug)});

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

/** The Design card's case, as the owner wrote it */
const AGENTIC_WORKFLOW_CASE = productCase(ProductCaseSlug.AgenticWorkflow, {
  title: 'Autobiographical Agentic Workflow',
  description:
    'One user, two hats, builder and user, in a loop of iteration and reflection.',
  drawing: Drawing.AgenticWorkflow,
  drawingLabel:
    'A triangle of me, the Mars Workbench app and Claude, split into a user half and a builder half. With my user hat I use the app daily; with my builder hat I instruct Claude, and Claude ships a new iteration of the app. Below me, a loop of reflecting and observing turns pain points and new ideas into the next instruction.',
});

/** The Engineering card's case, as the owner decided it */
const SPEC_BOUND_AUTONOMY_CASE = productCase(
  ProductCaseSlug.SpecBoundAutonomy,
  {
    title: 'Spec-Bound Autonomy',
    description:
      'The spec is the contract between me and the agent, and parallel tests enforce it before anything ships.',
    drawing: Drawing.SpecBoundAutonomy,
    drawingLabel:
      'I write the spec onto a stone stele: ID-1, tap a card to mark it done; ID-2, a done card flies into today’s ring; then ID-3 and ID-4. The spec goes into the harness, where Claude builds from it. The harness sends the build to four test gates at once, each checking one spec item behind a lock: unit ID-1, component ID-2, integration ID-3 and end to end ID-4. A lock opens only when its test passes. The first time, the integration test fails: its lock stays shut, and the build goes back to the harness to redo. The second time all four pass, and the build ships to prod, the Mars Workbench app.',
  },
);

/** The Product card's case, as the owner decided it */
const MCP_PLANNER_CASE = productCase(ProductCaseSlug.McpPlanner, {
  title: 'MCP-Assisted Weekly Planner and Tracker',
  description:
    'Bring your own AI, discuss the weekly plan, and track it on the app.',
  drawing: Drawing.McpPlanner,
  drawingLabel:
    'Two halves, Planning and Tracking. On the left, an even triangle: I discuss my week with my AI client, a chat window that could be Claude, ChatGPT or Gemini, and it settles the plan onto the Mars Workbench app over MCP; a dashed line from me to the app says I can still plan by hand. On the right, the app’s board with the week on it.',
});

/** The Future card's case, as the owner decided it */
const FUTURE_DIRECTIONS_CASE = productCase(ProductCaseSlug.FutureDirections, {
  title: 'Where should the app go?',
  description:
    'Lots of small ideas and four directions I’m interested in exploring next',
  drawing: Drawing.FutureDirections,
  drawingLabel:
    'The Mars Workbench app icon in the middle, with faint lines out to many small ideas and firm lines out to four directions: frictionless tracking, emotion measurement, a wearable, and an AI coach drawn as a kind elder',
});

/** The four section cards, in the order the section shows them, each with its one case */
export const SECTION_CARDS: readonly ProductCard[] = [
  {id: SectionCardId.Design, name: 'Design', cases: [AGENTIC_WORKFLOW_CASE]},
  {
    id: SectionCardId.Engineering,
    name: 'Engineering',
    cases: [SPEC_BOUND_AUTONOMY_CASE],
  },
  {id: SectionCardId.Product, name: 'Product', cases: [MCP_PLANNER_CASE]},
  {id: SectionCardId.Future, name: 'Future', cases: [FUTURE_DIRECTIONS_CASE]},
];

/** A product case and the card it is on */
export interface ProductCaseEntry {
  card: SectionCard;
  productCase: ProductCase;
}

/** Every product case, in the order the section shows them, each with its card */
export const PRODUCT_CASES: readonly ProductCaseEntry[] = SECTION_CARDS.flatMap(
  card => card.cases.map(productCase => ({card, productCase})),
);
