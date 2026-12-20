/**
 * `npm run check:doc-growth` (the Doc growth workflow, on every pull
 * request): a doc may grow past the word budget `main` sets for it only with
 * the owner's approval (scripts/docBudgets.mts).
 *
 * It reads the budget table from where the branch left `main`, not from the
 * branch, so a branch that raises its own table still needs the approval.
 * The approval is the `doc-growth` label, added by the owner on GitHub after
 * the last commit that grew one of those docs.
 *
 * Locally, with no pull request to read, it lists the docs that will need
 * the approval and passes: GITHUB_REPOSITORY=owner/repo PR_NUMBER=148 runs
 * the whole check.
 */
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {
  GROWTH_LABEL,
  countWords,
  findGrowthPastBase,
  isGrowthApproved,
  type BudgetTable,
  type LabelEvent,
} from './docBudgets.mts';
import {isCheckedDoc} from './docStyle.mts';

const TABLE_PATH = 'scripts/docBudgets.json';
const DEFAULT_BASE_BRANCH = 'origin/main';

const git = (...args: string[]) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

const baseName = process.env.DOCS_BASE ?? DEFAULT_BASE_BRANCH;
let base: string;
try {
  base = git('merge-base', baseName, 'HEAD').trim();
} catch {
  console.error(
    `check:doc-growth: can't find where this branch left ${baseName}. ` +
      'Fetch it, or name a base in DOCS_BASE. The check fails rather than check nothing.',
  );
  process.exit(1);
}

const readTable = (source: string): BudgetTable => JSON.parse(source);
let baseTable: BudgetTable;
try {
  baseTable = readTable(git('show', `${base}:${TABLE_PATH}`));
} catch {
  // The branch that brings the budgets in has no table on main to read.
  console.warn(
    `check:doc-growth: ${base.slice(0, 7)} has no ${TABLE_PATH}; the budgets begin on this branch, so its own table counts.`,
  );
  baseTable = readTable(readFileSync(TABLE_PATH, 'utf8'));
}

const docs = git('ls-files')
  .split('\n')
  .filter(isCheckedDoc)
  .map(path => ({path, words: countWords(readFileSync(path, 'utf8'))}));

const grown = findGrowthPastBase(baseTable, docs);
if (grown.length === 0) {
  console.warn(
    `check:doc-growth: no doc grows past main's budgets (${docs.length} docs read).`,
  );
  process.exit(0);
}

const listing = grown
  .map(
    ({path, words, limit}) => `- ${path}: ${words} words, main allows ${limit}`,
  )
  .join('\n');

if (!process.env.GITHUB_REPOSITORY) {
  console.warn(
    `check:doc-growth: these docs grow past main's budgets, and the pull request needs the owner's ${GROWTH_LABEL} label:\n${listing}`,
  );
  process.exit(0);
}

const {fetchAll, findPullNumber, repoOwner, repository} =
  await import('./githubApi.mjs');
const pullNumber = await findPullNumber();
if (!pullNumber) {
  console.error(
    `check:doc-growth: these docs grow past main's budgets, and no pull request was found to approve it:\n${listing}`,
  );
  process.exit(1);
}

// The last commit that touched a grown doc: the approval must come after it.
const lastGrowth = new Date(
  git(
    'log',
    '-1',
    '--format=%cI',
    `${base}..HEAD`,
    '--',
    ...grown.map(({path}) => path),
  ).trim() || 0,
);
const events: LabelEvent[] = await fetchAll(
  `/repos/${repository}/issues/${pullNumber}/events`,
);

if (isGrowthApproved(events, repoOwner, lastGrowth)) {
  console.warn(
    `check:doc-growth: the owner approved this growth on PR #${pullNumber}:\n${listing}`,
  );
  process.exit(0);
}

console.error(
  `check:doc-growth: these docs grow past main's budgets:\n${listing}\n\n` +
    `Each needs the owner's approval: the owner adds the ${GROWTH_LABEL} label to PR #${pullNumber} on GitHub, ` +
    `after its last commit that grew one. A label an agent adds doesn't count. ` +
    `Before asking, cut what can go without losing a fact (.claude/rules/doc-style.md › BUDGET-2).`,
);
process.exit(1);
