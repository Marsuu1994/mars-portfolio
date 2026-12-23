// Adapted from mars-workbench@368bed5 scripts/specCoverage.ts: the legacy-doc
// checks are left out, since every spec here is spec v2.

/**
 * Spec coverage as pure text checks, so it can be tested without touching
 * files: which items a spec v2 doc has (design/specs/README.md), which IDs
 * each test's title names, what's wrong between the two, and the list of
 * every item with the tests holding it. The command (`npm run check:spec`)
 * is scripts/checkSpec.mts.
 */

/**
 * An item's ID: `<AREA>-n` (`COL-2`), or `A`, `R` or `J` and a number; a
 * bullet of an item can carry a sub-ID of its own, the item's ID and a
 * number (`ROLE-1-2`, `J1-3`), which is an item of its own.
 */
const ID = String.raw`(?:[A-Z]+-\d+|[ARJ]\d+)(?:-\d+)?`;

/** A list item whose ID goes a second level down (`ROLE-1-1-1`), which a spec never writes. */
const NESTED_SUB_ID = new RegExp(
  String.raw`^\s*-\s+(?:\*\((?:pending|removing|bug)\)\*\s+)?\*\*((?:[A-Z]+-\d+|[ARJ]\d+)(?:-\d+){2,})\b`,
);

/** The item a sub-ID belongs to: `ROLE-1` for `ROLE-1-2`, `J1` for `J1-3`; null for an item's own ID. */
const parentOf = (id: string): string | null =>
  id.match(/^([A-Z]+-\d+|[ARJ]\d+)-\d+$/)?.[1] ?? null;

/** An item's marker, read only where it belongs: before the ID (`*(pending)* **BL-8**`). */
const MARKER = String.raw`\*\((pending|removing|bug)\)\*`;

/** A marker anywhere on a line, to catch one written after the ID. */
const ANY_MARKER = new RegExp(MARKER);

/** A list item that starts with a bold ID, its marker before it: `- **COL-2** …`, `- *(pending)* **J5 A week's work - desktop** …`. */
const LIST_ITEM_ID = new RegExp(
  String.raw`^\s*-\s+(?:${MARKER}\s+)?\*\*(${ID})\b`,
);

/** A table row whose first cell is an ID, its marker before it: `| A4 | Pull to Todo | …`, `| *(pending)* A8 | …`. */
const TABLE_ROW_ID = new RegExp(
  String.raw`^\|\s*(?:${MARKER}\s+)?(${ID})\s*\|`,
);

/** A whole ID, alone: `CARD-2`, `J1-3`. */
const SHORT_ID = new RegExp(String.raw`^${ID}$`);

/**
 * A full ID, alone: its spec's name, a colon and its ID in that spec
 * (`board:CARD-2`), unique across the site, as a test title writes it.
 */
const FULL_ID = new RegExp(String.raw`^([a-z0-9]+(?:-[a-z0-9]+)*):(${ID})$`);

/** A spec's name in a full ID: its file name without `.md` (`display-box`). */
export const specNameOf = (specPath: string) =>
  specPath.split('/').at(-1)!.replace(/\.md$/, '');

/**
 * A test call and its title: `it(`, `it.fails(`, `test(`, `test.step(`, …
 * The title is the first argument, a string literal in any quotes.
 */
const TEST_CALL =
  /\b(it|test)(?:\.(fails|skip|only|todo|step))?\s*\(\s*(['"`])((?:\\.|(?!\3)[^\\])*)\3/g;

/** A test file names the spec it holds: `// Spec: design/specs/board.md`. */
const SPEC_COMMENT = /^\/\/ Spec: (\S+)\s*$/gm;

/** A block comment, or a line that is only a comment: a test call in either holds nothing. */
const COMMENT = /\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm;

/** A skipped block: every test inside is off, whatever its own call says. */
const SKIPPED_DESCRIBE = /\bdescribe\.skip\b/;

export interface SpecItem {
  id: string;
  /** Designed but not built: no test may hold it yet */
  pending: boolean;
  /** Built, but the design drops it: its test holds it until it's deleted */
  removing: boolean;
  /** A known bug: an `it.fails` holds it */
  bug: boolean;
  /**
   * A marker on the item's line but not before its ID, where it isn't read:
   * how the line should start instead (`- *(removing)* **BL-6** …`), or null
   */
  misplacedMarker: string | null;
}

export interface TestTitle {
  title: string;
  /** The full IDs at the start of the title: `board:CARD-2` */
  ids: string[];
  /** IDs at the start of the title written without their spec, which a title never does */
  shortIds: string[];
  /** An `it.fails`: it holds a `(bug)` item */
  fails: boolean;
}

export interface TestFile {
  path: string;
  source: string;
}

export interface Spec {
  path: string;
  markdown: string;
}

/** How wide the terminal list's ID column is: the longest sub-ID (`ROLE-1-1`) and a gap. */
const ID_COLUMN_WIDTH = 10;

/** A test holding an item. */
interface Holder {
  path: string;
  title: string;
  fails: boolean;
}

/**
 * Where an item stands: the marker it carries, or, for an item without
 * one, whether a test holds it.
 */
type ItemState = 'held' | 'not held' | 'pending' | 'removing' | 'bug';

export interface ListedItem {
  id: string;
  state: ItemState;
  /** Each test holding it: `<file> › <title>` */
  heldBy: string[];
}

/** The name of a folder's own README, which is never a spec. */
const README = 'README.md';

/**
 * The specs among the files under design/specs, by their path from there:
 * a page's or a section's spec at the top (`home.md`), a spec shared by
 * several sections in `common/` (`common/display-box.md`), and a drawing's
 * that moves in `drawings/`. A README is never a spec, in any folder.
 */
export const pickSpecDocNames = (paths: string[]): string[] =>
  paths
    .filter(path => path.endsWith('.md') && path.split('/').at(-1) !== README)
    .sort();

/** A spec by its path from design/specs (`home.md`, `common/display-box.md`, `drawings/<name>.md`). */
export interface SpecDoc {
  name: string;
  markdown: string;
}

/**
 * Every doc in design/specs is written in spec v2, so a doc without a single
 * ID is a problem: the site has no legacy docs.
 */
export const findDocsWithoutIds = (docs: SpecDoc[]): string[] =>
  docs
    .filter(({markdown}) => parseSpecItems(markdown).length === 0)
    .map(
      ({name}) =>
        `design/specs/${name} has no IDs: every spec is written in spec v2 (\`design/specs/README.md › Spec v2\`).`,
    );

/** Every item in a spec, in order, with its markers. */
export const parseSpecItems = (markdown: string): SpecItem[] =>
  markdown.split('\n').flatMap(line => {
    const listMatch = line.match(LIST_ITEM_ID);
    const match = listMatch ?? line.match(TABLE_ROW_ID);
    if (!match) return [];
    const [, marker, id] = match;
    const strayMarker = marker ? undefined : line.match(ANY_MARKER)?.[1];
    return [
      {
        id,
        pending: marker === 'pending',
        removing: marker === 'removing',
        bug: marker === 'bug',
        misplacedMarker: strayMarker
          ? listMatch
            ? `- *(${strayMarker})* **${id}** …`
            : `| *(${strayMarker})* ${id} | …`
          : null,
      },
    ];
  });

/**
 * The titles in a test file that hold something, with their IDs. A skipped,
 * to-do or commented-out test holds nothing, and a title without IDs is left
 * out.
 */
export const parseTestTitles = (source: string): TestTitle[] =>
  [...source.replace(COMMENT, '').matchAll(TEST_CALL)].flatMap(
    ([, , modifier, , title]) => {
      if (modifier === 'skip' || modifier === 'todo') return [];
      const ids: string[] = [];
      const shortIds: string[] = [];
      for (const word of title.trim().split(/\s+/)) {
        if (FULL_ID.test(word)) ids.push(word);
        else if (SHORT_ID.test(word)) shortIds.push(word);
        else break;
      }
      return ids.length + shortIds.length > 0
        ? [{title, ids, shortIds, fails: modifier === 'fails'}]
        : [];
    },
  );

/** The specs a test file says it holds. */
export const parseSpecComments = (source: string): string[] =>
  [...source.matchAll(SPEC_COMMENT)].map(([, path]) => path);

/**
 * Reads every spec's items and finds the tests holding each one. Only a file
 * that names its specs (`// Spec: …`) is read, so an unrelated title such as
 * `UTF-8 input is decoded` is never taken for an ID. A title names each item
 * by its full ID (`board:COL-2`), whose spec part is one the file names, so
 * a file naming two specs can hold items with the same ID in each. A problem
 * on the test side (an ID written without its spec, one its spec doesn't
 * have, a skipped block) is reported here, one sentence each.
 */
const findHolders = (specs: Spec[], testFiles: TestFile[]) => {
  const problems: string[] = [];
  const itemsBySpec = new Map(
    specs.map(({path, markdown}) => [path, parseSpecItems(markdown)]),
  );
  /** Spec path → item ID → the tests holding it */
  const holdersBySpec = new Map(
    specs.map(({path}) => [path, new Map<string, Holder[]>()]),
  );

  for (const {path, source} of testFiles) {
    const specPaths = parseSpecComments(source);
    if (specPaths.length === 0) continue;
    if (SKIPPED_DESCRIBE.test(source.replace(COMMENT, ''))) {
      problems.push(
        `${path}: a describe.skip turns off every test inside it, which would still count as holding their IDs — skip or delete each test instead.`,
      );
    }
    const titles = parseTestTitles(source);
    const unknownSpec = specPaths.find(specPath => !itemsBySpec.has(specPath));
    if (unknownSpec) {
      problems.push(`${path}: ${unknownSpec} isn't a spec in design/specs.`);
      continue;
    }
    /** The specs the file names, by the name a full ID writes */
    const namedSpecs = new Map(
      specPaths.map(specPath => [specNameOf(specPath), specPath]),
    );
    const names = [...namedSpecs.keys()];

    for (const {title, ids, shortIds, fails} of titles) {
      for (const shortId of shortIds) {
        problems.push(
          `${path}: a title names ${shortId} without its spec — write its full ID: ${names.map(name => `\`${name}:${shortId}\``).join(' or ')}.`,
        );
      }
      for (const fullId of ids) {
        const [, name, id] = fullId.match(FULL_ID)!;
        const specPath = namedSpecs.get(name);
        if (!specPath) {
          problems.push(
            `${path}: a title names ${fullId}, but the file names no spec called ${name} on a \`// Spec:\` line.`,
          );
          continue;
        }
        if (!itemsBySpec.get(specPath)?.some(item => item.id === id)) {
          problems.push(
            `${path}: a title names ${fullId}, which ${specPath} doesn't have.`,
          );
          continue;
        }
        const holders = holdersBySpec.get(specPath);
        holders?.set(id, [...(holders.get(id) ?? []), {path, title, fails}]);
      }
    }
  }

  return {problems, itemsBySpec, holdersBySpec};
};

/**
 * Everything wrong between the v2 specs and the tests, one sentence each:
 * a marker written after its ID, an item no test holds, a bug no `it.fails` holds, an item that isn't a bug
 * held only by `it.fails`, a title naming an ID its spec doesn't have (or one
 * still pending), an ID used twice, a sub-ID two levels down or without its
 * item, and a skipped block in a test file.
 */
export const findSpecProblems = (
  specs: Spec[],
  testFiles: TestFile[],
): string[] => {
  const {problems, itemsBySpec, holdersBySpec} = findHolders(specs, testFiles);

  const specsByName = Map.groupBy(specs, ({path}) => specNameOf(path));
  for (const [name, sameName] of specsByName) {
    if (sameName.length > 1) {
      problems.push(
        `${sameName.map(({path}) => path).join(' and ')} share the name ${name}, so a full ID (\`${name}:…\`) can't tell them apart — rename one.`,
      );
    }
  }

  for (const {path, markdown} of specs) {
    for (const line of markdown.split('\n')) {
      const nested = line.match(NESTED_SUB_ID)?.[1];
      if (nested) {
        problems.push(
          `${path}: ${nested} goes two levels down — a sub-ID is one level only (\`ROLE-1-1\`), and a bullet under it has no ID.`,
        );
      }
    }
  }

  for (const [specPath, items] of itemsBySpec) {
    const seen = new Set<string>();
    const holders = holdersBySpec.get(specPath);
    for (const {id, pending, bug, misplacedMarker} of items) {
      if (seen.has(id)) problems.push(`${specPath}: ${id} is used twice.`);
      seen.add(id);
      const parent = parentOf(id);
      if (parent && !items.some(item => item.id === parent)) {
        problems.push(
          `${specPath}: ${id} is a sub-ID, but its item ${parent} isn't in the spec — a sub-ID sits under its item.`,
        );
      }
      if (misplacedMarker) {
        problems.push(
          `${specPath}: ${id}'s marker sits after its ID, where it isn't read — move it before the ID: \`${misplacedMarker}\`.`,
        );
        continue;
      }
      const heldBy = holders?.get(id) ?? [];
      if (pending) {
        for (const {path} of heldBy) {
          problems.push(
            `${path}: a title names ${specNameOf(specPath)}:${id}, which is still pending in ${specPath} — drop "(pending)" in the same change.`,
          );
        }
      } else if (heldBy.length === 0) {
        problems.push(
          `${specPath}: no test holds ${id} — name its full ID, \`${specNameOf(specPath)}:${id}\`, at the start of the title of the test that checks it.`,
        );
      } else if (bug && !heldBy.some(holder => holder.fails)) {
        problems.push(
          `${specPath}: ${id} is a known bug, but no \`it.fails\` holds it.`,
        );
      } else if (!bug && heldBy.every(holder => holder.fails)) {
        problems.push(
          `${specPath}: only an \`it.fails\` holds ${id}, which checks that it doesn't work — mark it *(bug)*, or hold it with a test that passes.`,
        );
      }
    }
  }

  return problems;
};

const stateOf = (
  {pending, removing, bug}: SpecItem,
  heldBy: Holder[],
): ItemState => {
  if (pending) return 'pending';
  if (removing) return 'removing';
  if (bug) return 'bug';
  return heldBy.length > 0 ? 'held' : 'not held';
};

/**
 * Every item in one spec, in order, with where it stands and the tests
 * holding it. Every spec is read, so a test file that names this spec and
 * another counts too.
 */
export const listSpecItems = (
  spec: Spec,
  specs: Spec[],
  testFiles: TestFile[],
): ListedItem[] => {
  const {itemsBySpec, holdersBySpec} = findHolders(specs, testFiles);
  const holders = holdersBySpec.get(spec.path);
  return (itemsBySpec.get(spec.path) ?? []).map(item => {
    const heldBy = holders?.get(item.id) ?? [];
    return {
      id: item.id,
      state: stateOf(item, heldBy),
      heldBy: heldBy.map(({path, title}) => `${path} › ${title}`),
    };
  });
};

/** A content file under src/content, by its path. */
export interface ContentFile {
  path: string;
  source: string;
}

/** A comment in a content file: a block, or a line that starts with `//` (a URL's `//` is kept). */
const CONTENT_COMMENT = /\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm;

/** An import line, whose path is no content. */
const IMPORT_LINE = /^import\b.*$/gm;

/** An enum, whose values are keys the code uses, not words the page shows. */
const ENUM_BLOCK = /\benum\s+\w+\s*\{[^}]*\}/g;

/** A string literal in any quotes; a template with `${…}` in it is left out. */
const STRING_LITERAL = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g;

/** A string worth looking for: it has a letter or a digit, and isn't one character. */
const isWord = (text: string) => text.length > 1 && /[\p{L}\p{N}]/u.test(text);

/** The strings a content file holds: the words and facts the page shows. */
export const parseContentStrings = (source: string): string[] =>
  [
    ...source
      .replace(CONTENT_COMMENT, '')
      .replace(IMPORT_LINE, '')
      .replace(ENUM_BLOCK, '')
      .matchAll(STRING_LITERAL),
  ]
    .map(([, , text]) => text)
    .filter(text => isWord(text) && !text.includes('${'));

/** A bold phrase in a line: `**View more**`, an escaped star (`\*`) in it or not. */
const BOLD = /\*\*((?:\\\*|[^*])+?)\*\*/g;

/** A Markdown escape: `\*` stands for `*`. */
const ESCAPE = /\\(.)/g;

/** A phrase that starts with an ID is the item's own label (`**J1 Looking at the work - desktop**`). */
const STARTS_WITH_ID = new RegExp(String.raw`^${ID}\b`);

/** A rail dot's number before a section's title: `01 About`. */
const LEADING_NUMBER = /^\d+\s+/;

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);

/** Whether a phrase is a content string, or holds one as whole words. */
const quotesString = (phrase: string, text: string) =>
  phrase === text ||
  new RegExp(
    String.raw`(?<![\p{L}\p{N}])${escapeRegExp(text)}(?![\p{L}\p{N}])`,
    'u',
  ).test(phrase);

/** An item's line, with the ID it belongs to. */
interface ItemLine {
  id: string;
  line: string;
}

/**
 * Each line of a spec that belongs to an item: the item's own line, and the
 * lines after it up to the next item or heading. Context, before the first
 * item, belongs to none.
 */
const parseItemLines = (markdown: string): ItemLine[] => {
  let currentId: string | null = null;
  return markdown.split('\n').flatMap(line => {
    if (/^#/.test(line)) {
      currentId = null;
      return [];
    }
    const match = line.match(LIST_ITEM_ID) ?? line.match(TABLE_ROW_ID);
    if (match) currentId = match[2];
    return currentId ? [{id: currentId, line}] : [];
  });
};

/** An item that quotes content: its spec, its ID, and each phrase with the file it comes from. */
export interface ContentQuote {
  specPath: string;
  id: string;
  phrases: {phrase: string; contentPath: string}[];
}

/**
 * Every item that quotes the site's content
 * (`design/specs/README.md › Content`): a bold phrase that is, or holds as whole words, a string from a
 * content file. A fixed UI word is let through: a phrase that is one of
 * `frameWords` (a section's title or its header link), with a rail dot's
 * number before it or not. Words a component holds, such as **View more**,
 * are in no content file, so they never match.
 */
export const findContentQuotes = (
  specs: Spec[],
  contentFiles: ContentFile[],
  frameWords: string[],
): ContentQuote[] => {
  const frame = new Set(frameWords);
  const contentStrings = contentFiles.flatMap(({path, source}) =>
    parseContentStrings(source).map(text => ({text, path})),
  );
  const quotes = new Map<string, ContentQuote>();
  for (const {path: specPath, markdown} of specs) {
    for (const {id, line} of parseItemLines(markdown)) {
      for (const [, bold] of line.matchAll(BOLD)) {
        const phrase = bold.replace(ESCAPE, '$1').trim();
        if (STARTS_WITH_ID.test(phrase)) continue;
        if (frame.has(phrase.replace(LEADING_NUMBER, ''))) continue;
        // The string it quotes most of: itself, or else the longest it holds
        const [source] = contentStrings
          .filter(({text}) => quotesString(phrase, text))
          .sort((first, second) => second.text.length - first.text.length);
        if (!source) continue;
        const key = `${specPath}\n${id}`;
        const quote = quotes.get(key) ?? {specPath, id, phrases: []};
        if (quote.phrases.some(quoted => quoted.phrase === phrase)) continue;
        quote.phrases.push({phrase, contentPath: source.path});
        quotes.set(key, quote);
      }
    }
  }
  return [...quotes.values()];
};

/** The baseline: by spec path, the IDs of the items that quoted content when the check began. */
export type ContentBaseline = Record<string, string[]>;

/** Where the baseline lives, for the messages. */
export const CONTENT_BASELINE_PATH = 'scripts/specContentBaseline.json';

/**
 * The ratchet on quoted content, one sentence each: an item that quotes
 * content and isn't in the baseline, and a baseline entry whose item no
 * longer quotes any, so the list only shrinks.
 */
export const findContentProblems = (
  quotes: ContentQuote[],
  baseline: ContentBaseline,
): string[] => {
  const problems: string[] = [];
  const quoted = new Set(quotes.map(({specPath, id}) => `${specPath}\n${id}`));
  const listed = new Set(
    Object.entries(baseline).flatMap(([specPath, ids]) =>
      ids.map(id => `${specPath}\n${id}`),
    ),
  );
  for (const {specPath, id, phrases} of quotes) {
    if (listed.has(`${specPath}\n${id}`)) continue;
    const phraseList = phrases
      .map(({phrase, contentPath}) => `**${phrase}** (${contentPath})`)
      .join(', ');
    problems.push(
      `${specPath}: ${id} quotes the site's content: ${phraseList} — name the part instead, and let its test read the words from the content file (\`design/specs/README.md › Content\`).`,
    );
  }
  for (const [specPath, ids] of Object.entries(baseline)) {
    for (const id of ids) {
      if (quoted.has(`${specPath}\n${id}`)) continue;
      problems.push(
        `${specPath}: ${id} no longer quotes content — delete it from ${CONTENT_BASELINE_PATH}, so the list only shrinks.`,
      );
    }
  }
  return problems;
};

/**
 * One spec's list for the terminal: an item per line with where it stands,
 * then each test holding it on its own indented line.
 */
export const formatSpecList = (specPath: string, items: ListedItem[]) =>
  [
    specPath,
    '',
    ...items.flatMap(({id, state, heldBy}) => [
      `${id.padEnd(ID_COLUMN_WIDTH)}${state}`,
      ...heldBy.map(holder => `  ${holder}`),
    ]),
    '',
  ].join('\n');

/**
 * One spec's list as a Markdown table, for CI's job summary: a cell's `|`
 * is escaped, and an item's tests are one per line within its cell.
 */
export const formatSpecTable = (specPath: string, items: ListedItem[]) => {
  const cell = (text: string) => text.replaceAll('|', String.raw`\|`);
  return [
    `### ${specPath}`,
    '',
    '| ID | State | Held by |',
    '| --- | --- | --- |',
    ...items.map(
      ({id, state, heldBy}) =>
        `| ${id} | ${state} | ${heldBy.map(cell).join('<br>') || '—'} |`,
    ),
    '',
  ].join('\n');
};
