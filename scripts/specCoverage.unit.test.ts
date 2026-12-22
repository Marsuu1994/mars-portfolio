// Adapted from mars-workbench@368bed5 scripts/specCoverage.unit.test.ts: no
// legacy-doc tests, and a test for the docs without IDs instead.
import {describe, expect, it} from 'vitest';
import {
  findContentProblems,
  findContentQuotes,
  findDocsWithoutIds,
  findSpecProblems,
  formatSpecList,
  formatSpecTable,
  listSpecItems,
  parseSpecItems,
  pickSpecDocNames,
  parseContentStrings,
  parseTestTitles,
  type ContentQuote,
  type ListedItem,
} from './specCoverage.mts';

const SPEC_PATH = 'design/specs/board.md';
/** A common spec that also has an A1 */
const BOX_PATH = 'design/specs/common/display-box.md';

const SPEC = `# Board

- **COL-1** Two columns.
- **COL-2** Todo is sorted:
  - by kind: one-offs first
- *(removing)* **COL-3** Done runs latest first; replaced by COL-4.
- *(pending)* **COL-4** Done runs by kind.
- *(pending)* **BL-8** A pile per group.
- *(bug)* **ST-2 Returning user** — The recap leaves out steps.

| ID | Action | Where |
| --- | --- | --- |
| A1 | Start a plan | the empty board's button |

- **J1 New user** — ST-1 → A1.
`;

const spec = {path: SPEC_PATH, markdown: SPEC};

/**
 * A test call in a sample source. Written through this, the samples never
 * read as real test calls, so check:spec doesn't take this file's text for
 * tests that name spec IDs.
 */
const call = (method: string, title: string, quote = "'") =>
  `${method}(${quote}${title}${quote}, () => {});`;

/** A test file holding the spec, or these specs, with these test calls. */
const testFile = (
  calls: string,
  path = 'src/board.test.tsx',
  specPaths = [SPEC_PATH],
) => ({
  path,
  source: `${specPaths.map(specPath => `// Spec: ${specPath}`).join('\n')}\nimport {it} from 'vitest';\n${calls}`,
});

/** Calls that hold every non-pending item above. */
const HOLDING_EVERY_ITEM = [
  call('it', 'board:COL-1 board:COL-2 shows two sorted columns'),
  call('it', 'board:COL-3 runs Done latest first'),
  call('it.fails', 'board:ST-2 recaps every kind'),
  call('test', 'board:J1 a new user starts a plan'),
  call('test.step', 'board:A1 start a plan'),
].join('\n');

describe('parseSpecItems', () => {
  it('reads the IDs of list items and table rows, with their markers', () => {
    expect(parseSpecItems(SPEC)).toEqual([
      {
        id: 'COL-1',
        pending: false,
        removing: false,
        bug: false,
        misplacedMarker: null,
      },
      {
        id: 'COL-2',
        pending: false,
        removing: false,
        bug: false,
        misplacedMarker: null,
      },
      {
        id: 'COL-3',
        pending: false,
        removing: true,
        bug: false,
        misplacedMarker: null,
      },
      {
        id: 'COL-4',
        pending: true,
        removing: false,
        bug: false,
        misplacedMarker: null,
      },
      {
        id: 'BL-8',
        pending: true,
        removing: false,
        bug: false,
        misplacedMarker: null,
      },
      {
        id: 'ST-2',
        pending: false,
        removing: false,
        bug: true,
        misplacedMarker: null,
      },
      {
        id: 'A1',
        pending: false,
        removing: false,
        bug: false,
        misplacedMarker: null,
      },
      {
        id: 'J1',
        pending: false,
        removing: false,
        bug: false,
        misplacedMarker: null,
      },
    ]);
  });

  it("reads a bullet's sub-ID as an item of its own, with its marker", () => {
    const markdown = [
      '- **ROLE-1** Five role words:',
      '  - **ROLE-1-1** software engineer',
      '  - *(removing)* **ROLE-1-2** imperfect perfectionist; replaced by ROLE-1-6.',
      '  - *(pending)* **ROLE-1-6** pragmatic perfectionist',
      '- **J1 Opening the page**:',
      '  - **J1-1** open the page',
    ].join('\n');
    expect(
      parseSpecItems(markdown).map(({id, pending, removing}) => ({
        id,
        pending,
        removing,
      })),
    ).toEqual([
      {id: 'ROLE-1', pending: false, removing: false},
      {id: 'ROLE-1-1', pending: false, removing: false},
      {id: 'ROLE-1-2', pending: false, removing: true},
      {id: 'ROLE-1-6', pending: true, removing: false},
      {id: 'J1', pending: false, removing: false},
      {id: 'J1-1', pending: false, removing: false},
    ]);
  });

  it("reads a marker before a table row's ID", () => {
    expect(
      parseSpecItems('| *(pending)* A8 | Open a queue | the card |'),
    ).toEqual([
      {
        id: 'A8',
        pending: true,
        removing: false,
        bug: false,
        misplacedMarker: null,
      },
    ]);
  });

  it('flags a marker written after the ID, which it does not read', () => {
    expect(parseSpecItems('- **BL-6** *(removing)* Replaced by BL-9.')).toEqual(
      [
        {
          id: 'BL-6',
          pending: false,
          removing: false,
          bug: false,
          misplacedMarker: '- *(removing)* **BL-6** …',
        },
      ],
    );
  });

  it("flags a table row whose marker is in a later cell, with the row's own fix", () => {
    expect(
      parseSpecItems(
        '| A3 | Pull to Todo | the card | *(pending)* takes the next |',
      ),
    ).toEqual([
      {
        id: 'A3',
        pending: false,
        removing: false,
        bug: false,
        misplacedMarker: '| *(pending)* A3 | …',
      },
    ]);
  });
});

describe('parseTestTitles', () => {
  it('reads the full IDs at the start of each title, in any quotes and across lines', () => {
    const source = [
      call('it', 'board:CARD-2 board:R4 a Done card is dimmed', '"'),
      // A title on its own line, in backticks
      call('it', 'board:MV-4 a refused move goes back', '`').replace(
        '(',
        '(\n  ',
      ),
      call('it.fails', 'board:ST-2 recaps every kind'),
      call('it', 'sorts without an ID'),
      call('it.skip', 'board:COL-3 skipped, so it holds nothing'),
      `// ${call('it', 'board:COL-4 commented out, so it holds nothing')}`,
      `/* ${call('it', 'board:BL-8 in a block comment, so it holds nothing')} */`,
    ].join('\n');
    expect(parseTestTitles(source)).toEqual([
      {
        title: 'board:CARD-2 board:R4 a Done card is dimmed',
        ids: ['board:CARD-2', 'board:R4'],
        shortIds: [],
        fails: false,
      },
      {
        title: 'board:MV-4 a refused move goes back',
        ids: ['board:MV-4'],
        shortIds: [],
        fails: false,
      },
      {
        title: 'board:ST-2 recaps every kind',
        ids: ['board:ST-2'],
        shortIds: [],
        fails: true,
      },
    ]);
  });

  it('reads sub-IDs, and a spec name with dashes', () => {
    expect(
      parseTestTitles(
        call(
          'it',
          'about-section:ROLE-1 about-section:ROLE-1-1 home:J1-2 the role words',
        ),
      ),
    ).toEqual([
      {
        title:
          'about-section:ROLE-1 about-section:ROLE-1-1 home:J1-2 the role words',
        ids: ['about-section:ROLE-1', 'about-section:ROLE-1-1', 'home:J1-2'],
        shortIds: [],
        fails: false,
      },
    ]);
  });

  it('reads an ID written without its spec apart, wherever it sits among the full ones', () => {
    expect(
      parseTestTitles(call('it', 'board:COL-1 COL-2 board:A1 mixed')),
    ).toEqual([
      {
        title: 'board:COL-1 COL-2 board:A1 mixed',
        ids: ['board:COL-1', 'board:A1'],
        shortIds: ['COL-2'],
        fails: false,
      },
    ]);
  });
});

describe('findSpecProblems', () => {
  it('finds nothing when every item is held', () => {
    expect(findSpecProblems([spec], [testFile(HOLDING_EVERY_ITEM)])).toEqual(
      [],
    );
  });

  it('reports an item no test holds', () => {
    const calls = HOLDING_EVERY_ITEM.replace(
      'board:COL-1 board:COL-2',
      'board:COL-2',
    );
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      `${SPEC_PATH}: no test holds COL-1 — name its full ID, \`board:COL-1\`, at the start of the title of the test that checks it.`,
    ]);
  });

  it('reports an item being removed that no test holds: its test goes only with the item', () => {
    const calls = HOLDING_EVERY_ITEM.replace(
      call('it', 'board:COL-3 runs Done latest first'),
      '',
    );
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      `${SPEC_PATH}: no test holds COL-3 — name its full ID, \`board:COL-3\`, at the start of the title of the test that checks it.`,
    ]);
  });

  it('reports a marker written after its ID, and nothing else about that item', () => {
    const misplaced = {
      path: SPEC_PATH,
      markdown: SPEC.replace(
        '- *(pending)* **BL-8** A pile per group.',
        '- **BL-8** *(pending)* A pile per group.',
      ),
    };
    expect(
      findSpecProblems([misplaced], [testFile(HOLDING_EVERY_ITEM)]),
    ).toEqual([
      `${SPEC_PATH}: BL-8's marker sits after its ID, where it isn't read — move it before the ID: \`- *(pending)* **BL-8** …\`.`,
    ]);
  });

  it('reports a bug no it.fails holds', () => {
    const calls = HOLDING_EVERY_ITEM.replace('it.fails(', 'it(');
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      `${SPEC_PATH}: ST-2 is a known bug, but no \`it.fails\` holds it.`,
    ]);
  });

  it("reports a title naming an ID the spec doesn't have, or one still pending", () => {
    const calls = `${HOLDING_EVERY_ITEM}\n${call('it', 'board:COL-9 board:BL-8 not there yet')}`;
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      `src/board.test.tsx: a title names board:COL-9, which ${SPEC_PATH} doesn't have.`,
      `src/board.test.tsx: a title names board:BL-8, which is still pending in ${SPEC_PATH} — drop "(pending)" in the same change.`,
    ]);
  });

  it('reports an ID a title writes without its spec, and holds nothing by it', () => {
    const calls = HOLDING_EVERY_ITEM.replace(
      'board:COL-1 board:COL-2',
      'COL-1 board:COL-2',
    );
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      'src/board.test.tsx: a title names COL-1 without its spec — write its full ID: `board:COL-1`.',
      `${SPEC_PATH}: no test holds COL-1 — name its full ID, \`board:COL-1\`, at the start of the title of the test that checks it.`,
    ]);
  });

  it('reports a full ID whose spec the file does not name', () => {
    const calls = `${HOLDING_EVERY_ITEM}\n${call('it', 'home:COL-1 elsewhere')}`;
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      'src/board.test.tsx: a title names home:COL-1, but the file names no spec called home on a `// Spec:` line.',
    ]);
  });

  it('holds an ID that two specs both have by its full ID, in a file that names both', () => {
    const box = {
      path: BOX_PATH,
      markdown: '| ID | Action |\n| --- | --- |\n| A1 | Press the box |\n',
    };
    const calls = `${HOLDING_EVERY_ITEM}\n${call('test.step', 'display-box:A1 press the box')}`;
    const file = testFile(calls, 'e2e/board.spec.ts', [SPEC_PATH, BOX_PATH]);
    expect(findSpecProblems([spec, box], [file])).toEqual([]);
    expect(listSpecItems(box, [spec, box], [file])).toEqual([
      {
        id: 'A1',
        state: 'held',
        heldBy: ['e2e/board.spec.ts › display-box:A1 press the box'],
      },
    ]);
  });

  it('reports two specs that share a name, which a full ID cannot tell apart', () => {
    const twin = {path: 'design/specs/common/board.md', markdown: SPEC};
    expect(
      findSpecProblems([spec, twin], [testFile(HOLDING_EVERY_ITEM)]),
    ).toContain(
      `${SPEC_PATH} and design/specs/common/board.md share the name board, so a full ID (\`board:…\`) can't tell them apart — rename one.`,
    );
  });

  it('reports a sub-ID more than one level down, counting from the item ID of either shape', () => {
    // COL-2-1 and J1-1 are both one level down: an area ID has one more dash than A, R or J
    const markdown = `${SPEC}- **COL-2-1** One level.\n- **J1-1** One level.\n- **COL-2-1-1** Too deep.\n- **J1-1-1** Too deep.\n`;
    const depthProblems = findSpecProblems(
      [{path: SPEC_PATH, markdown}],
      [testFile(HOLDING_EVERY_ITEM)],
    ).filter(problem => problem.includes('levels down'));
    expect(depthProblems).toEqual([
      `${SPEC_PATH}: COL-2-1-1 goes two levels down — a sub-ID is one level only (\`ROLE-1-1\`), and a bullet under it has no ID.`,
      `${SPEC_PATH}: J1-1-1 goes two levels down — a sub-ID is one level only (\`ROLE-1-1\`), and a bullet under it has no ID.`,
    ]);
  });

  it('reports a sub-ID whose item is not in the spec', () => {
    const markdown = `${SPEC}- **BL-3-1** No BL-3.\n`;
    expect(
      findSpecProblems(
        [{path: SPEC_PATH, markdown}],
        [testFile(HOLDING_EVERY_ITEM)],
      ),
    ).toContain(
      `${SPEC_PATH}: BL-3-1 is a sub-ID, but its item BL-3 isn't in the spec — a sub-ID sits under its item.`,
    );
  });

  it('reports an ID used twice in a spec', () => {
    const twice = {path: SPEC_PATH, markdown: `${SPEC}- **COL-1** Again.\n`};
    expect(findSpecProblems([twice], [testFile(HOLDING_EVERY_ITEM)])).toContain(
      `${SPEC_PATH}: COL-1 is used twice.`,
    );
  });

  it("reads no titles in a file that doesn't name its spec", () => {
    const unrelated = {
      path: 'src/utils/text.test.ts',
      source: call('it', 'UTF-8 input is decoded'),
    };
    const unmarkedHolder = {
      path: 'src/other.test.ts',
      source: call('it', 'board:COL-1 shows two columns'),
    };
    expect(
      findSpecProblems([spec], [testFile(HOLDING_EVERY_ITEM), unrelated]),
    ).toEqual([]);
    // Without its Spec comment, a test holds nothing
    const calls = HOLDING_EVERY_ITEM.replace(
      'board:COL-1 board:COL-2',
      'board:COL-2',
    );
    expect(findSpecProblems([spec], [testFile(calls), unmarkedHolder])).toEqual(
      [
        `${SPEC_PATH}: no test holds COL-1 — name its full ID, \`board:COL-1\`, at the start of the title of the test that checks it.`,
      ],
    );
  });

  it('reports an item that is no bug, held only by an it.fails', () => {
    const calls = HOLDING_EVERY_ITEM.replace(
      "it('board:COL-1 board:COL-2",
      "it.fails('board:COL-1 board:COL-2",
    );
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      `${SPEC_PATH}: only an \`it.fails\` holds COL-1, which checks that it doesn't work — mark it *(bug)*, or hold it with a test that passes.`,
      `${SPEC_PATH}: only an \`it.fails\` holds COL-2, which checks that it doesn't work — mark it *(bug)*, or hold it with a test that passes.`,
    ]);
  });

  it('reports a describe.skip, whose tests would still count', () => {
    const calls = `describe.skip('A move', () => {\n${HOLDING_EVERY_ITEM}\n});`;
    expect(findSpecProblems([spec], [testFile(calls)])).toEqual([
      'src/board.test.tsx: a describe.skip turns off every test inside it, which would still count as holding their IDs — skip or delete each test instead.',
    ]);
  });
});

describe('listSpecItems', () => {
  it('lists every item in order, with where it stands and the tests holding it', () => {
    const calls = `${HOLDING_EVERY_ITEM}\n${call('it', 'board:COL-2 keeps its order')}`;
    expect(listSpecItems(spec, [spec], [testFile(calls)])).toEqual([
      {
        id: 'COL-1',
        state: 'held',
        heldBy: [
          'src/board.test.tsx › board:COL-1 board:COL-2 shows two sorted columns',
        ],
      },
      {
        id: 'COL-2',
        state: 'held',
        heldBy: [
          'src/board.test.tsx › board:COL-1 board:COL-2 shows two sorted columns',
          'src/board.test.tsx › board:COL-2 keeps its order',
        ],
      },
      {
        id: 'COL-3',
        state: 'removing',
        heldBy: ['src/board.test.tsx › board:COL-3 runs Done latest first'],
      },
      {id: 'COL-4', state: 'pending', heldBy: []},
      {id: 'BL-8', state: 'pending', heldBy: []},
      {
        id: 'ST-2',
        state: 'bug',
        heldBy: ['src/board.test.tsx › board:ST-2 recaps every kind'],
      },
      {
        id: 'A1',
        state: 'held',
        heldBy: ['src/board.test.tsx › board:A1 start a plan'],
      },
      {
        id: 'J1',
        state: 'held',
        heldBy: ['src/board.test.tsx › board:J1 a new user starts a plan'],
      },
    ]);
  });

  it('marks an item without a marker or a test as not held', () => {
    const calls = HOLDING_EVERY_ITEM.replace(
      'board:COL-1 board:COL-2',
      'board:COL-2',
    );
    expect(listSpecItems(spec, [spec], [testFile(calls)])[0]).toEqual({
      id: 'COL-1',
      state: 'not held',
      heldBy: [],
    });
  });
});

const LISTED: ListedItem[] = [
  {
    id: 'COL-1',
    state: 'held',
    heldBy: ['a.test.ts › COL-1 a | b', 'b.test.ts › COL-1 c'],
  },
  {id: 'BL-8', state: 'pending', heldBy: []},
];

describe('formatSpecList', () => {
  it('writes an item per line, each test holding it indented below', () => {
    expect(formatSpecList(SPEC_PATH, LISTED)).toBe(
      [
        SPEC_PATH,
        '',
        'COL-1     held',
        '  a.test.ts › COL-1 a | b',
        '  b.test.ts › COL-1 c',
        'BL-8      pending',
        '',
      ].join('\n'),
    );
  });
});

describe('formatSpecTable', () => {
  it("writes a Markdown table, a test per line, escaping a title's pipes", () => {
    expect(formatSpecTable(SPEC_PATH, LISTED)).toBe(
      [
        `### ${SPEC_PATH}`,
        '',
        '| ID | State | Held by |',
        '| --- | --- | --- |',
        String.raw`| COL-1 | held | a.test.ts › COL-1 a \| b<br>b.test.ts › COL-1 c |`,
        '| BL-8 | pending | — |',
        '',
      ].join('\n'),
    );
  });
});

const BOARD_DOC = {name: 'board.md', markdown: SPEC};
const NOTES_DOC = {name: 'notes.md', markdown: '# Notes\n\n- A plain line.\n'};

describe('findDocsWithoutIds', () => {
  it('finds nothing when every doc has IDs', () => {
    expect(findDocsWithoutIds([BOARD_DOC])).toEqual([]);
  });

  it('reports a doc with no IDs', () => {
    expect(findDocsWithoutIds([BOARD_DOC, NOTES_DOC])).toEqual([
      'design/specs/notes.md has no IDs: every spec is written in spec v2 (`design/specs/README.md › Spec v2`).',
    ]);
  });
});

describe('pickSpecDocNames', () => {
  it('picks the specs at the top, in common/ and in drawings/, and no README in any folder', () => {
    expect(
      pickSpecDocNames([
        'README.md',
        'product-section.md',
        'common',
        'common/README.md',
        'common/display-box.md',
        'drawings/spec-bound-autonomy-drawing.md',
        'home.md',
        'notes.txt',
      ]),
    ).toEqual([
      'common/display-box.md',
      'drawings/spec-bound-autonomy-drawing.md',
      'home.md',
      'product-section.md',
    ]);
  });
});

const WORK_PATH = 'design/specs/work-section.md';
const CONTENT_PATH = 'src/content/workSection.ts';

/** A content file: its words, a URL, an enum's values, an import and comments, which hold no words. */
const CONTENT_SOURCE = `import {Drawing} from './drawings';

/** The Work section's words: 'Not a word' */
export enum WorkCaseId {
  App = 'app',
  Systems = 'systems',
}
// 'Not a word either'
export const WORK_TAGLINE = 'Tagline placeholder';
export const WORK_CASES = [
  {name: "App - Jarvis", href: 'https://github.com/marsuu1994', id: WorkCaseId.App},
  {name: \`Systems - Email\`, stage: 'v0', mark: '*', letter: 'a'},
];
`;

const contentFile = {path: CONTENT_PATH, source: CONTENT_SOURCE};

/** The frame's words: a section's title and its header link. */
const FRAME_WORDS = ['Work', 'Product'];

const workSpec = (markdown: string) => ({path: WORK_PATH, markdown});

describe('parseContentStrings', () => {
  it("reads a content file's strings in any quotes, URLs whole, and no enum value, import, comment or lone mark", () => {
    expect(parseContentStrings(CONTENT_SOURCE)).toEqual([
      'Tagline placeholder',
      'App - Jarvis',
      'https://github.com/marsuu1994',
      'Systems - Email',
      'v0',
    ]);
  });

  it('leaves out a template with a value in it', () => {
    expect(
      parseContentStrings('export const LABEL = `${count} cases`;'),
    ).toEqual([]);
  });
});

describe('findContentQuotes', () => {
  it("finds a bold phrase that is a content string, or holds one as whole words, in an item's lines", () => {
    const markdown = `# Work

## Section

- **SEC-2** The boxes, each with its name:
  - **SEC-2-1** **App - Jarvis**;
  - **SEC-2-2** **Systems - Email - v0**.

  The last one reads **Tagline placeholder** below it.
`;
    expect(
      findContentQuotes([workSpec(markdown)], [contentFile], FRAME_WORDS),
    ).toEqual<ContentQuote[]>([
      {
        specPath: WORK_PATH,
        id: 'SEC-2-1',
        phrases: [{phrase: 'App - Jarvis', contentPath: CONTENT_PATH}],
      },
      {
        specPath: WORK_PATH,
        id: 'SEC-2-2',
        phrases: [
          {phrase: 'Systems - Email - v0', contentPath: CONTENT_PATH},
          {phrase: 'Tagline placeholder', contentPath: CONTENT_PATH},
        ],
      },
    ]);
  });

  it('reads an escaped star in a bold phrase as the star itself', () => {
    const markdown = String.raw`- **CAP-1** The caption reads **\*Tagline placeholder**.`;
    const source = "export const CAPTION = '*Tagline placeholder';";
    expect(
      findContentQuotes(
        [workSpec(markdown)],
        [{path: CONTENT_PATH, source}],
        FRAME_WORDS,
      ),
    ).toEqual<ContentQuote[]>([
      {
        specPath: WORK_PATH,
        id: 'CAP-1',
        phrases: [{phrase: '*Tagline placeholder', contentPath: CONTENT_PATH}],
      },
    ]);
  });

  it('lets through the fixed UI words: a frame word with a rail number or not, and words in no content file', () => {
    const markdown = `- **SEC-1** The section is titled **Work**, the header links to **Product**, and its rail dot reads **02 Product**.
- **BOX-4** **View more** shows **Coming soon**.
`;
    expect(
      findContentQuotes(
        [workSpec(markdown)],
        [contentFile, {path: 'src/content/product.ts', source: "'Product'"}],
        FRAME_WORDS,
      ),
    ).toEqual([]);
  });

  it("reads no phrase in Context, even after an item, an item's own ID or a journey's title, or a string held only in part", () => {
    const markdown = `# Work

## Section

- **SEC-1** The section.

## Context

- Section: titled **App - Jarvis**.

## Journeys

- **J1 App - Jarvis - desktop**: open the page
  - **J1-1** look at **Jarvis** and **Systems - Emails**
`;
    expect(
      findContentQuotes([workSpec(markdown)], [contentFile], FRAME_WORDS),
    ).toEqual([]);
  });

  it('names each phrase once in an item, from the longest string it holds', () => {
    const markdown = `- **SEC-2** **Systems - Email** then **Systems - Email** again.`;
    const source = `${CONTENT_SOURCE}\nexport const CHANNEL = 'Email';`;
    expect(
      findContentQuotes(
        [workSpec(markdown)],
        [
          {
            path: 'src/content/contact.ts',
            source: "export const CHANNEL = 'Email';",
          },
          {path: CONTENT_PATH, source},
        ],
        FRAME_WORDS,
      ),
    ).toEqual<ContentQuote[]>([
      {
        specPath: WORK_PATH,
        id: 'SEC-2',
        phrases: [{phrase: 'Systems - Email', contentPath: CONTENT_PATH}],
      },
    ]);
  });
});

describe('findContentProblems', () => {
  const quote = (id: string): ContentQuote => ({
    specPath: WORK_PATH,
    id,
    phrases: [{phrase: 'App - Jarvis', contentPath: CONTENT_PATH}],
  });

  it('finds nothing when every item that quotes content is in the baseline', () => {
    expect(
      findContentProblems([quote('SEC-2-1')], {[WORK_PATH]: ['SEC-2-1']}),
    ).toEqual([]);
  });

  it('reports an item that quotes content and is not in the baseline', () => {
    expect(findContentProblems([quote('SEC-2-1')], {})).toEqual([
      `${WORK_PATH}: SEC-2-1 quotes the site's content: **App - Jarvis** (${CONTENT_PATH}) — name the part instead, and let its test read the words from the content file (\`design/specs/README.md › Content\`).`,
    ]);
  });

  it('reports a baseline entry whose item no longer quotes content, or is gone, so the list only shrinks', () => {
    expect(findContentProblems([], {[WORK_PATH]: ['SEC-2-1']})).toEqual([
      `${WORK_PATH}: SEC-2-1 no longer quotes content — delete it from scripts/specContentBaseline.json, so the list only shrinks.`,
    ]);
  });

  it('tells apart the same ID in two specs', () => {
    expect(
      findContentProblems([quote('SEC-2-1')], {
        'design/specs/projects-section.md': ['SEC-2-1'],
      }),
    ).toHaveLength(2);
  });
});
