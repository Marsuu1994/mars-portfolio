import {
  type Article,
  ArticleBlockKind,
  heading,
  paragraph,
  quote,
  steps,
} from '../article';
import {Drawing} from '../drawings';

/** The test that guards MV-4, simplified from the one in Mars Workbench */
const MOVE_TEST = `// Simplified from the real test
it(
  'MV-4 a refused move puts only its card back, once the other cards have saved',
  async () => {
    await complete('Render it with Mol*');
    await complete('File tax report');

    // The server refuses the first card. The second is still saving,
    // so the first one waits.
    refuse('Render it with Mol*');
    expect(cardsIn('DONE')).toContain('Render it with Mol*');

    // Once the second has saved, only the refused card goes back.
    save('File tax report');
    expect(cardsIn('TODO')).toContain('Render it with Mol*');
    expect(cardsIn('DONE')).toContain('File tax report');
  },
);`;

/** Spec-Bound Autonomy, as the owner decided its text */
export const SPEC_BOUND_AUTONOMY_ARTICLE: Article = {
  body: [
    paragraph(
      'To me, an AI agent is like a child with enormous strength. It can build almost anything I ask for, and once in a while it does something wrong without noticing. So when I build Mars Workbench with Claude, the question is how to harness that strength.',
    ),
    paragraph(
      'My answer is a spec. I think of it as the Code of Hammurabi: I write the laws, they are carved in stone, and the agent has to follow them. Inside the laws, it is free to work on its own. That is what I mean by spec-bound autonomy. But I learned that laws alone are not enough. They also need someone to guard them.',
    ),

    heading('Phase one: the laws were only words'),
    paragraph(
      'Mars Workbench, my weekly planner, has been spec-driven from the beginning. In February 2026, I already had documents that described the flows of the app, step by step. Take dragging a card. The board does an optimistic update: the card moves right away, before the server has saved it. And if the save fails, the document said:',
    ),
    quote('On failure, UI rolls back to previous state.'),
    paragraph(
      'It was prose, a verbal agreement between me and Claude. Nothing ever went completely wrong with it. But as I used the app, I kept finding small details that behaved differently from what we had settled. Slowly, I forgot parts of the flows myself. Claude did read the documents, but how much of them did it really follow? I didn’t know.',
    ),
    paragraph(
      'So in early November we checked the documents against the code, and found about 40 places where the two didn’t match.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.SpecMismatch,
      label:
        'A page of prose on the left and the app on the right. Of the thin dashed lines between them, one arrives and the rest break off at a red cross: about 40 places where the two didn’t match.',
    },

    heading('Phase two: every law gets a guard'),
    paragraph(
      'The idea that changed this came from a chat with my former tech lead: guard product behavior with tests. So I gave every behavior of the product an ID, and every ID at least one test that carries it in its title. The same sentence became this:',
    ),
    quote(
      '**MV-4** If the server refuses a move, only that card goes back to where it was. While other cards are still saving, it goes back once they have saved.',
    ),
    paragraph('And this is its test, with the ID at the start of its title:'),
    {kind: ArticleBlockKind.Code, code: MOVE_TEST, highlight: 'MV-4'},
    paragraph(
      'A script checks that the two stay matched: an ID without a test fails, and so does a test that names an ID that doesn’t exist. It runs in CI on every push, next to the tests themselves.',
    ),
    paragraph(
      'It took a few iterations to get here. At first, my real guards were unit and integration tests, plus a few end-to-end tests that only checked the main paths. They held the logic and the server, but not how the UI behaves: a card that dims when it’s done, or one that goes back when a save fails.',
    ),
    paragraph(
      'So my first plan was one end-to-end test for every action. But each of them has to start the whole app, with a real database and a signed-in user. That is a lot for a card going dim. What we were missing was a layer that tests one piece of the UI on its own. In November we added component tests, and the four layers settled:',
    ),
    {
      kind: ArticleBlockKind.Table,
      columns: ['Layer', 'What it guards', 'Example'],
      rows: [
        [
          'Unit',
          'The logic: calculations that need nothing else running',
          'A task I finish late on Tuesday night fills Tuesday’s ring, not Wednesday’s',
        ],
        [
          'Component',
          'The UI: what one part of the page shows, and how it reacts when I use it',
          'When the server refuses a move, only that card goes back (MV-4)',
        ],
        [
          'Integration',
          'The server: its rules, and what really lands in the database',
          'On Monday the old week closes: unfinished habits expire, one-offs and project steps wait',
        ],
        [
          'End to end',
          'The whole app wired together: one journey, from the browser to the database and back',
          'I pull cards in, finish them and reload the page, and it’s all still there',
        ],
      ],
    },

    heading('How a feature lands'),
    paragraph(
      'With these guards in place, I now spend roughly 80% of my energy on design, while engineering lands fast and still clears my bar.',
    ),
    paragraph(
      'Take the progress bar on my board, which became a row of rings. The old bar filled up bit by bit, just like the dots on my habit cards, and the two were confusing next to each other. I wanted a shape that still fills up through the day, but can’t be mistaken for the dots. Maybe a ring, like Apple’s.',
    ),
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-progress-bar.webp',
      width: 1810,
      height: 630,
      label:
        'The old board: a percentage, points and a week progress bar above the columns',
      caption:
        'Before: one bar for the whole week, next to points and percentages.',
    },
    {
      kind: ArticleBlockKind.Picture,
      src: '/articles/workbench-day-rings.webp',
      width: 1810,
      height: 648,
      label: 'The board now: a ring for each day of the week above the columns',
      caption: 'After: a ring for each day, filled by what I finished.',
    },
    paragraph('The whole feature landed through the same loop:'),
    steps(
      '**Design.** Claude draws options, I pick, and we adjust, again and again. The rings were one part of a bigger redesign of the board, which took 37 rounds of review over five days.',
      '**Write the spec.** Once the design is final, we write down how each part behaves. What does a ring count? What opens when I press it? What happens when the day is complete? Each answer becomes an item with an ID, marked as pending.',
      '**Implement the spec.** Claude writes the test for an item first, and sees it fail. Then it builds until the test passes.',
      '**Review.** Separate reviewer agents compare the work with the spec, item by item. They didn’t write the code, so they read it with fresh eyes.',
      '**Verify.** The last step is mostly me. I open a preview of the app on my computer and on my phone, and use the feature the way I would on a normal day. Whatever feels off goes back to Claude.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.FeatureTimeline,
      label:
        'A timeline. A bracket marked 5 days spans design, 37 rounds. After a break, a bracket marked about 1 day spans the rest: write spec, implement spec, review and verify.',
    },

    heading('What the guards can’t do'),
    paragraph(
      'A failing test tells me the work is not done. A passing test only tells me that what it checks is true. So the guards need checking too, and that’s why a test has to fail once before we trust it. And whether something looks right, or feels good to use, is still for me to judge.',
    ),
    paragraph(
      'The system is also not finished. The board follows the new format, while most of the older pages still live in prose. They move over on a ratchet: new work has to use the new format, and old pages migrate one at a time without slipping back.',
    ),

    heading('Beyond product behavior'),
    paragraph(
      'The setup has already outgrown Mars Workbench. It now lives as a shared system, `mars-harness`, and runs this very portfolio—including the rules for writing docs like this one. Writing has no unit tests, so tone and structure lean on an LLM as judge instead. It’s a softer guard, and I treat it that way.',
    ),
    {
      kind: ArticleBlockKind.Drawing,
      drawing: Drawing.SharedHarness,
      label:
        'mars-harness, with its rules, skills, reviewers and checks, sends one red line down to each repository: mars-workbench, mars-portfolio, mars-workbench-native, and more.',
    },
    paragraph(
      'The spec doesn’t replace me. It takes over the part I was bad at, which was remembering everything we had agreed on, so I can spend my energy on what to build and how it should feel.',
    ),
  ],
  references: [],
};
