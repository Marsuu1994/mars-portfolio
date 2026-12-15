import {type ArticleBlock, ArticleBlockKind} from './article';
import {Drawing} from './drawings';
import {DemoVersion, PRODUCT_DEMO, ProductCaseSlug} from './productSection';

/**
 * Each product case's article: the caption under its drawing at the top, and
 * its body (design/specs/product-case-page.md). The title, the lede and the
 * drawing are the case's own, in `productSection.ts`.
 */
export interface ProductArticle {
  /** The line under the case's drawing, at the top of the article */
  heroCaption: string;
  body: readonly ArticleBlock[];
}

/** The demo video's posters, as pictures: each the moment the plan lands on the board */
const DESKTOP_POSTER = {
  src: PRODUCT_DEMO.videos[DemoVersion.Desktop].poster,
  width: 1920,
  height: 1200,
};
const MOBILE_POSTER = {
  src: PRODUCT_DEMO.videos[DemoVersion.Mobile].poster,
  width: 1080,
  height: 1350,
};

/** Short builders, so each article reads as its text */
const paragraph = (text: string): ArticleBlock => ({
  kind: ArticleBlockKind.Paragraph,
  text,
});
const heading = (text: string): ArticleBlock => ({
  kind: ArticleBlockKind.Heading,
  text,
});
const quote = (text: string): ArticleBlock => ({
  kind: ArticleBlockKind.Quote,
  text,
});
const list = (...items: string[]): ArticleBlock => ({
  kind: ArticleBlockKind.List,
  items,
});

/** The Engineering article's figure: how new UI goes from a design to the preview */
const SPEC_TO_PREVIEW_FIGURE: ArticleBlock = {
  kind: ArticleBlockKind.Figure,
  drawing: Drawing.SpecToPreview,
  label:
    'Three stages from left to right. DESIGN: a mockup with two options, A and B, with a loop of review rounds above it. SPEC: a sheet of items, each starting with its ID. BUILD: code, and a test for each ID, all ticked. Each stage carries its issue label: design, feature-spec and feature-implement. The build goes down to a phone showing the preview, and a dashed line runs from the preview back to the design: the next issue.',
  caption:
    'New UI goes through three issues in order: a design, its spec and its build. The preview is where I accept it',
};

const AGENTIC_WORKFLOW: ProductArticle = {
  heroCaption:
    'Me, the app and Claude: the user half on the left, the builder half on the right',
  body: [
    paragraph(
      'I’m the only user of Mars Workbench, and I’m also the one who builds it. That sounds like a shortcut, and in some ways it is: there are no interviews to schedule and no one to recruit. It also means every opinion in the app is one I have to argue with myself.',
    ),
    heading('Two hats'),
    paragraph(
      'With my user hat on, I open the board in the morning, tap a card when it’s done and watch it fly into today’s ring. With my builder hat on, I’m in a Claude Code session, describing what should change. The two hats never come off at the same time, and that is the point: the user doesn’t think about how it’s built, and the builder doesn’t get to skip what the user felt.',
    ),
    paragraph(
      'The loop under the drawing is where the work happens. I use the app, notice what rubs, write it down, hand it to Claude, ship it, and use it again the next morning. The reflection is the slow part, and it’s the part I can’t hand off.',
    ),
    quote(
      'The distance between a pain point and its fix is one loop, not a roadmap.',
    ),
    heading('Notice, then write it down'),
    paragraph(
      'Most ideas arrive while I’m using the app, which is the worst moment to act on them. So nothing gets built from a passing thought. It goes into a GitHub issue first, one issue per thing, and each issue carries one label: `design`, `feature-spec`, `feature-implement`, `enhancement`, `question` or `harness`.',
    ),
    paragraph(
      'The label says what kind of thinking the issue needs. A `design` issue is mine to decide, fully. A `feature-implement` issue is settled, and an agent can take it from start to pull request.',
    ),
    heading('Designs are argued on a phone'),
    paragraph(
      'A design starts as a self-contained HTML mockup, with its options side by side. Claude draws it, and I review it, usually on my phone, through a link that opens the newest round with one tap. Every comment I leave is logged next to the code, one file per pull request: what each comment caught, and how it ended.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      ...DESKTOP_POSTER,
      alt: 'Mars Workbench on a laptop and a phone, both showing the week’s board with the plan just landed on it',
      caption:
        'The moment a week’s plan lands on the board, on a laptop and a phone',
    },
    paragraph(
      'After enough rounds, patterns show. The same kind of comment keeps coming back, and that is a signal: a rule is missing. A comment that comes back twice becomes a rule, or better, a check a script can run.',
    ),
    heading('Taste, written down'),
    paragraph(
      'Those patterns became the Principles, a short list every design is judged by. They came from calls I made on real screens, not from a book, and each one cites the review it came from. A few of them:',
    ),
    list(
      '**Take resistance away, amplify feedback.** The work still to do stays calm and small, and the work done is celebrated loudly.',
      '**A pile in plain sight is pressure.** What isn’t for now stays folded away.',
      '**Status marks must not look like controls.** A state you can’t change by clicking is never drawn as a checkbox.',
      '**Interacting never changes size.** The layout holds still while you use it.',
    ),
    paragraph(
      'Writing taste down did something I didn’t expect. Claude stopped proposing the designs I would reject. Not because it guessed my taste, but because the taste was in the repository now, with examples, where an agent reads it before it draws.',
    ),
    heading('What two hats cost'),
    paragraph(
      'Being my own user has a blind spot: I can’t unlearn the app. I know where every button is, so I can’t tell when one is hard to find. The loop is honest about the friction I feel, and quiet about the friction a stranger would feel. That’s the next thing to design for.',
    ),
  ],
};

const SPEC_BOUND_AUTONOMY: ProductArticle = {
  heroCaption:
    'From the spec to prod: four test gates, a redo on the first round, and a ship on the second',
  body: [
    paragraph(
      'Letting an agent write most of the code is easy. Trusting what it ships is the hard part. My answer is a contract between me and the agent: the spec. If it isn’t in the spec, it isn’t decided. If it is in the spec, a test proves it.',
    ),
    heading('A spec is written for a person'),
    paragraph(
      'Every page has a spec, and its reader has no technical background. It says what the page shows and what a reader can do on it, item by item, and every item starts with an ID. Two items in the spirit of the drawing’s stele:',
    ),
    {
      kind: ArticleBlockKind.Code,
      note: 'design/specs/board.md',
      code: '- **TAP-1** Tapping a card twice marks it done.\n- **TAP-2** A done card flies into today’s ring, and the ring grows as it lands.',
    },
    paragraph(
      'An item is something anyone can check by looking at the page. “A group shows a pile” isn’t one. “A group with tasks behind its next one shows one thin sheet for each of them, at most three” is.',
    ),
    heading('Every item has a test that names it'),
    paragraph(
      'A test names the items it holds at the start of its title. That is the whole mechanism, and it is almost boring:',
    ),
    {
      kind: ArticleBlockKind.Code,
      note: 'Board.component.test.tsx',
      code: "it('board:TAP-1 board:TAP-2 a card tapped twice is done and flies into today’s ring', async () => {\n  // …\n});",
    },
    paragraph(
      'A script in CI, `check:spec`, reads every spec and every test title. It fails the build when an item has no test, when a test names an item that doesn’t exist, or when a test already claims an item that is still marked as pending.',
    ),
    {
      kind: ArticleBlockKind.Code,
      note: 'Terminal',
      code: '$ npm run check:spec -- --list product-section\nSEC-4     held\n  ProductSection.component.test.tsx › product-section:SEC-4 the section shows …\nSEC-5     held\n  ProductSection.component.test.tsx › product-section:SEC-5 the cards sit …',
    },
    heading('Tests in parallel, each at its own layer'),
    paragraph(
      'Each item is tested once, in the lowest layer that can hold it. Pure functions get unit tests. What a component shows and does is tested in a real browser, on a desktop screen and on a phone’s touch screen. The journeys run end to end against the production build, at both widths and in both themes.',
    ),
    SPEC_TO_PREVIEW_FIGURE,
    paragraph(
      'The layers run side by side, and a change ships only when every gate is open. In the drawing that is the join, the **&** where the four lines meet again before prod.',
    ),
    heading('Autonomy inside the walls'),
    paragraph(
      'Inside those walls, the agent has a lot of room. A cloud session can take an issue, build it, run every check, open the pull request and fix a red CI run by itself. Before the push, a reviewer agent reads the diff against the spec with fresh eyes, not anchored on the session’s own work, and returns a verdict per item.',
    ),
    quote(
      'The agent chooses how. The spec decides what, and the tests decide when it’s done.',
    ),
    heading('When a gate stays shut'),
    paragraph(
      'In the drawing, the integration gate stays shut on the first round, and the build goes back to the harness to redo. That is the common case, not the exception. A red test is cheap: it names the item it broke, so the fix starts from a sentence a person wrote, not from a stack trace.',
    ),
    paragraph(
      'A test also has to fail before it is trusted. For behaviour that already exists, the session breaks the code once, watches the test turn red, then puts the code back. A test that can’t fail holds nothing.',
    ),
    heading('What it costs'),
    paragraph(
      'Specs take time to write, and they drift when nobody reads them. Writing them for a reader with no technical background is what keeps them honest: if I can’t follow an item, the agent can’t either.',
    ),
  ],
};

const MCP_PLANNER: ProductArticle = {
  heroCaption:
    'Planning on the left, over MCP with the AI client I already use; tracking on the right, on the app',
  body: [
    paragraph(
      'Most planners ask you to plan inside them. Mars Workbench has no chat box. I already talk to an AI client every day, so the app meets me there: over MCP, the client I already use can read my week and write the plan onto the board.',
    ),
    heading('Three kinds of work'),
    paragraph(
      'A week mixes three kinds of work, and the app keeps them apart, because they behave differently.',
    ),
    {
      kind: ArticleBlockKind.Figure,
      drawing: Drawing.ThreeKindsOfWork,
      label:
        'Three cards side by side. HABIT: a loop, and a row of seven days, five of them done. PROJECT: a path of steps climbing to a flag, three of them done. ONE-OFF: a single task with a tick, over a small four-square priority matrix. Arrows lead from all three down into one board, THIS WEEK, with seven days and a few cards in them.',
      caption:
        'A habit repeats with no end, a project is a finite list of steps, and a one-off is done once. All three meet on the week’s board',
    },
    list(
      '**Habit**: a workout, flashcards, two coding problems a day. It repeats, daily or weekly, and never finishes.',
      '**Project**: a course or a book. A finite, ordered list of steps, which go onto a week a few at a time.',
      '**One-off**: renew a passport, book the dentist. Done once, and sorted on a priority matrix by how urgent and how important it is.',
    ),
    paragraph(
      'Which is which comes down to one question: is there a finite list to get through toward one goal? Three lectures a week from a twelve-lecture course is a project with twelve steps, three of them on this week. It isn’t a habit that repeats three times.',
    ),
    heading('Planning is a conversation'),
    paragraph(
      'On a Sunday I open my AI client and ask it to plan the week. Before anything else, the server hands it a guide, and the guide is opinionated:',
    ),
    {
      kind: ArticleBlockKind.Code,
      note: 'From the planning guide',
      code: '1. Read this guide before anything else in a conversation.\n2. Call get_planning_context before you propose or change anything.\n3. Ask before you assume, and propose before you write.\n4. Plan, then schedule: settle projects and habits first, then the week.\n5. Keep the focus narrow: 3 habits and 4 active projects are already a full plate.',
    },
    paragraph(
      'So the conversation starts with a recap, not a plan: what got done last week, which habit slipped, where each project stands. Then it asks what this week is for. Only after I answer does it propose, and only after I agree does it write.',
    ),
    quote('Ask before you assume, and propose before you write.'),
    heading('Calibrate, don’t aspire'),
    paragraph(
      'Last week’s numbers feed back in. A low completion rate, or many cards that ran out of time, means I took on too much, and the guide tells the client to ease off: a habit on fewer days, or one project fewer. A plan I finish beats a plan I admire.',
    ),
    heading('Tracking is a tap'),
    {
      kind: ArticleBlockKind.Picture,
      ...MOBILE_POSTER,
      alt: 'Mars Workbench on a phone, showing the week’s board with the plan just landed on it',
      caption: 'The week’s plan on the board, on a phone',
    },
    paragraph(
      'Once the plan lands, the app is for doing, not planning. A card is completed with a tap, and it flies into today’s ring. The backlog stays folded to an edge, because a pile in plain sight is pressure.',
    ),
    heading('Bring your own AI'),
    paragraph(
      'The dashed line in the drawing matters too: I can still plan by hand. MCP is a door, not a dependency. Any client that speaks the protocol can sit at the top of the triangle, and the app doesn’t care which one it is.',
    ),
  ],
};

const FUTURE_DIRECTIONS: ProductArticle = {
  heroCaption:
    'Many small ideas on faint lines, and four directions on firm ones',
  body: [
    paragraph(
      'The app works for me today. The interesting question is what it should become, and I keep two lists for it: many small ideas, and four directions that would change what the app is.',
    ),
    heading('Small ideas'),
    paragraph(
      'Small ideas are cheap to keep and cheap to drop. Each one is a line in an issue, and most of them stay there. A few that keep coming back:',
    ),
    list(
      'A short review of last week’s rings, right before planning the next one.',
      'Carrying an unfinished one-off into the next week with one tap, instead of planning it again.',
      'Quiet evenings: after a set hour, nothing in the app asks for attention.',
    ),
    paragraph(
      'None of them changes what the app is. They make the same loop a little smoother, and that’s why they can wait.',
    ),
    heading('Four directions'),
    paragraph(
      '**Frictionless tracking.** A tap to complete a card is already one step. The next step is zero: a workout logged by the watch, a chapter logged by the reader. The app should notice the work, not ask about it.',
    ),
    paragraph(
      '**Emotion measurement.** A completion rate says what I did, not how it felt. A week that was all green and miserable is a bad week. A light signal, a word at the end of the day, would let the plan follow my energy, not only my time.',
    ),
    paragraph(
      '**A wearable.** A phone is a distraction machine: opening it to tap a card invites ten other things. A glance and a tap on the wrist would keep the app to its one job.',
    ),
    paragraph(
      '**An AI coach.** Not a chatbot that cheers, but a kind elder: someone who has seen many weeks like mine, notices the patterns I don’t, and says the quiet thing at the right time.',
    ),
    quote('The best version of this app is the one I barely notice.'),
    heading('How I’ll choose'),
    paragraph(
      'The rule for the app is the rule for its future: take resistance away, amplify feedback. So each direction gets the same question. Does it take a step away, or add a voice? Frictionless tracking and the wearable take steps away. Emotion and the coach add a voice, and a voice has to earn its place.',
    ),
    paragraph(
      'Whichever comes first goes the way everything else did: a spike for its open questions, a mockup argued round by round, a spec, and tests that name each of its items.',
    ),
  ],
};

/** Each product case's article, by its slug */
export const PRODUCT_ARTICLES: Record<ProductCaseSlug, ProductArticle> = {
  [ProductCaseSlug.AgenticWorkflow]: AGENTIC_WORKFLOW,
  [ProductCaseSlug.SpecBoundAutonomy]: SPEC_BOUND_AUTONOMY,
  [ProductCaseSlug.McpPlanner]: MCP_PLANNER,
  [ProductCaseSlug.FutureDirections]: FUTURE_DIRECTIONS,
};
