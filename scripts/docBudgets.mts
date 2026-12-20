/**
 * Each doc's word budget, as pure functions (AGENTS.md › Documentation
 * Style; the plan is in design/spike/doc-style-ratchet.md › 预算).
 *
 * The table is scripts/docBudgets.json:
 *
 * - `caps`: the most words a kind of doc may hold, by path pattern (`*`
 *   stands for any name within one folder). A doc no pattern names has no
 *   budget: a page's spec, a spike.
 * - `descriptionCharacters`: the most characters a skill's or an agent's
 *   `description` may hold, checked when a change touches it.
 * - `baseline`: a doc already over its cap when the budgets began, frozen at
 *   its size then. It may shrink; when it does by more than a tenth, its
 *   baseline must come down with it, and once it is under its cap, its entry
 *   goes.
 *
 * `npm run check:docs` holds every doc to the branch's own table. A doc
 * that must grow past it raises its number in the table, and
 * `npm run check:doc-growth` then holds the raise to the owner's approval
 * (scripts/checkDocGrowth.mts).
 */

export interface BudgetCap {
  kind: string;
  paths: string[];
  words: number;
}

export interface BudgetTable {
  caps: BudgetCap[];
  descriptionCharacters: number;
  baseline: Record<string, number>;
}

/** How much a baseline may sit above its doc before it must come down: a tenth */
export const STALE_BASELINE_MARGIN = 0.1;

const CJK_IDEOGRAPH = /[\u3400-\u9fff\uf900-\ufaff]/u;
const FENCED_CODE = /^\s*(```|~~~)[\s\S]*?^\s*\1.*$/gm;

/** A doc's words, fenced code left out; a CJK ideograph counts half a word. */
export const countWords = (markdown: string) => {
  const prose = markdown.replace(FENCED_CODE, '');
  const ideographs = [...prose].filter(character =>
    CJK_IDEOGRAPH.test(character),
  ).length;
  const latinWords = prose
    .replace(new RegExp(CJK_IDEOGRAPH.source, 'gu'), ' ')
    .split(/\s+/)
    .filter(word => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.round(latinWords + ideographs / 2);
};

/** A path pattern as a regular expression: `*` is any name within one folder. */
const patternToRegExp = (pattern: string) =>
  new RegExp(
    `^${pattern
      .split('*')
      .map(part => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('[^/]*')}$`,
  );

/** The cap that names this doc, if any. */
export const findCap = ({caps}: BudgetTable, path: string) =>
  caps.find(({paths}) =>
    paths.some(pattern => patternToRegExp(pattern).test(path)),
  ) ?? null;

/** A doc's limit: its baseline when it has one, else its kind's cap. */
export const findLimit = (table: BudgetTable, path: string) => {
  const cap = findCap(table, path);
  const baseline = table.baseline[path];
  if (baseline !== undefined) return {words: baseline, kind: 'its baseline'};
  if (!cap) return null;
  const {words, kind} = cap;
  return {words, kind: `the cap for ${kind}`};
};

export interface DocWords {
  path: string;
  words: number;
}

export interface BudgetProblem {
  path: string;
  message: string;
}

/**
 * Every doc over the branch's own limit, and every baseline that no longer
 * fits its doc: more than a tenth above it, or kept for a doc under its cap.
 */
export const findBudgetProblems = (
  table: BudgetTable,
  docs: DocWords[],
): BudgetProblem[] => {
  const problems: BudgetProblem[] = [];
  const wordsByPath = new Map(docs.map(({path, words}) => [path, words]));

  for (const {path, words} of docs) {
    const limit = findLimit(table, path);
    if (!limit) continue;
    const {words: limitWords, kind: limitKind} = limit;
    if (words > limitWords) {
      problems.push({
        path,
        message:
          `${words} words, over ${limitKind} of ${limitWords}. Cut it back. ` +
          `If it can't be cut without losing a fact, raise its number in ` +
          `scripts/docBudgets.json, which needs the owner's approval.`,
      });
    }
  }

  for (const [path, baseline] of Object.entries(table.baseline)) {
    const words = wordsByPath.get(path);
    const cap = findCap(table, path);
    if (words === undefined) {
      problems.push({
        path,
        message: `a baseline for a doc that isn't there: delete its entry.`,
      });
    } else if (cap && words <= cap.words) {
      const {kind, words: capWords} = cap;
      problems.push({
        path,
        message: `${words} words, under the cap for ${kind} (${capWords}): delete its baseline.`,
      });
    } else if (baseline > words * (1 + STALE_BASELINE_MARGIN)) {
      problems.push({
        path,
        message: `${words} words, more than a tenth under its baseline of ${baseline}: lower the baseline to ${words}.`,
      });
    }
  }
  return problems;
};

/** The docs over the limits of `main`'s table: each needs the owner's approval to grow. */
export const findGrowthPastBase = (
  baseTable: BudgetTable,
  docs: DocWords[],
): (DocWords & {limit: number})[] =>
  docs.flatMap(({path, words}) => {
    const limit = findLimit(baseTable, path);
    return limit && words > limit.words
      ? [{path, words, limit: limit.words}]
      : [];
  });

/** The label the owner adds to a pull request to let its docs grow */
export const GROWTH_LABEL = 'doc-growth';

/** A pull request's label event, as GitHub's issue events list returns it */
export interface LabelEvent {
  event: string;
  created_at: string;
  label?: {name: string};
  actor?: {login: string} | null;
  performed_via_github_app?: {slug: string} | null;
}

/**
 * Whether the owner approved the growth: the doc-growth label stands on the
 * pull request, and the event that last added it was the owner's own, on the
 * web or a phone, after `since` (the last commit that grew a doc).
 *
 * A cloud session acts under the owner's account too, but through the Claude
 * GitHub App, which GitHub records in `performed_via_github_app`; the owner's
 * own click has none. A local session's label can't be told apart: the rule
 * that a local session takes no outward action without the owner's
 * permission holds that gap (AGENTS.md › Version Control › Local sessions).
 */
export const isGrowthApproved = (
  events: LabelEvent[],
  owner: string,
  since: Date,
) => {
  const labelEvents = events.filter(
    ({event, label}) =>
      (event === 'labeled' || event === 'unlabeled') &&
      label?.name === GROWTH_LABEL,
  );
  const last = labelEvents.at(-1);
  if (!last || last.event !== 'labeled') return false;
  const {actor, performed_via_github_app: viaApp, created_at: addedAt} = last;
  return actor?.login === owner && !viaApp && new Date(addedAt) > since;
};
