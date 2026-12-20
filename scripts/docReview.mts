/**
 * Whether a pull request's rule docs passed `doc-reviewer`, as pure
 * functions (AGENTS.md › Subagents). scripts/checkDocReview.mts runs them.
 *
 * Once the reviewer passes a change, the PR description says
 * `Doc review: PASS at <commit>`. The check fails when a PR changes a rule
 * doc and its description has no such line, or when a rule doc changed after
 * that commit, so a review always covers the docs as they are.
 */

/**
 * The rule docs, as `.claude/agents/doc-reviewer.md` › The rule docs lists
 * them. A page's spec, a spike and a review log are not among them.
 */
const RULE_DOCS = [
  /^AGENTS\.md$/,
  /(^|\/)README\.md$/,
  /^\.claude\/.*\.md$/,
  /^design\/design-language\/.*\.md$/,
  /^reviews\/AGENTS\.md$/,
];

/** Docs a README pattern would name, but the reviewer leaves alone */
const NOT_RULE_DOCS = [/^design\/brainstorm\//, /(^|\/)node_modules\//];

export const isRuleDoc = (path: string) =>
  RULE_DOCS.some(pattern => pattern.test(path)) &&
  !NOT_RULE_DOCS.some(pattern => pattern.test(path));

const REVIEW_LINE = /^\s*Doc review:\s*PASS at\s+`?([0-9a-f]{7,40})`?\s*$/im;

/** The commit the description says the reviewer passed, or null when it says none. */
export const findReviewedCommit = (description: string) =>
  description.match(REVIEW_LINE)?.[1] ?? null;

export interface DocReviewInput {
  /** The rule docs the PR changes, against where it left `main` */
  changedRuleDocs: string[];
  /** The commit the description names, or null */
  reviewedCommit: string | null;
  /** Whether that commit is on this branch; false when it names none */
  isReviewedCommitOnBranch: boolean;
  /** The rule docs changed after that commit */
  ruleDocsChangedSince: string[];
}

/** Why the review doesn't hold, or null when it does. */
export const findReviewProblem = ({
  changedRuleDocs,
  reviewedCommit,
  isReviewedCommitOnBranch,
  ruleDocsChangedSince,
}: DocReviewInput): string | null => {
  if (changedRuleDocs.length === 0) return null;
  if (!reviewedCommit) {
    return `this PR changes ${changedRuleDocs.length} rule docs (${changedRuleDocs.join(', ')}), and its description has no "Doc review: PASS at <commit>" line. Run doc-reviewer, then add the line.`;
  }
  if (!isReviewedCommitOnBranch) {
    return `the description's "Doc review: PASS at ${reviewedCommit}" names no commit on this branch.`;
  }
  if (ruleDocsChangedSince.length > 0) {
    return `rule docs changed after ${reviewedCommit}, the commit doc-reviewer passed: ${ruleDocsChangedSince.join(', ')}. Run doc-reviewer on them, then update the line.`;
  }
  return null;
};
