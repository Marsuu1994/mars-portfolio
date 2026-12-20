/**
 * `npm run check:doc-review` (the Doc review workflow, on every pull
 * request): a PR that changes a rule doc says in its description that
 * `doc-reviewer` passed it, at a commit no later rule doc change follows
 * (scripts/docReview.mts).
 *
 * The workflow passes the description in PR_BODY. Locally, with no
 * description to read, it lists the rule docs the branch changes and passes.
 */
import {execFileSync} from 'node:child_process';
import {
  findReviewProblem,
  findReviewedCommit,
  isRuleDoc,
} from './docReview.mts';

const DEFAULT_BASE_BRANCH = 'origin/main';

const git = (...args: string[]) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

const changedRuleDocsSince = (commit: string) =>
  git('diff', '--name-only', commit, 'HEAD')
    .split('\n')
    .filter(path => path !== '' && isRuleDoc(path));

const baseName = process.env.DOCS_BASE ?? DEFAULT_BASE_BRANCH;
let base: string;
try {
  base = git('merge-base', baseName, 'HEAD').trim();
} catch {
  console.error(
    `check:doc-review: can't find where this branch left ${baseName}. ` +
      'Fetch it, or name a base in DOCS_BASE. The check fails rather than check nothing.',
  );
  process.exit(1);
}

const changedRuleDocs = changedRuleDocsSince(base);
const description = process.env.PR_BODY;
if (description === undefined) {
  console.log(
    changedRuleDocs.length === 0
      ? 'check:doc-review: this branch changes no rule doc.'
      : `check:doc-review: this branch changes ${changedRuleDocs.length} rule docs, which need "Doc review: PASS at <commit>" in the PR description: ${changedRuleDocs.join(', ')}.`,
  );
  process.exit(0);
}

const reviewedCommit = findReviewedCommit(description);
let isReviewedCommitOnBranch = false;
let ruleDocsChangedSince: string[] = [];
if (reviewedCommit) {
  try {
    git('merge-base', '--is-ancestor', reviewedCommit, 'HEAD');
    isReviewedCommitOnBranch = true;
    ruleDocsChangedSince = changedRuleDocsSince(reviewedCommit);
  } catch {
    isReviewedCommitOnBranch = false;
  }
}

const problem = findReviewProblem({
  changedRuleDocs,
  reviewedCommit,
  isReviewedCommitOnBranch,
  ruleDocsChangedSince,
});
if (problem) {
  console.error(`check:doc-review: ${problem}`);
  process.exit(1);
}
console.log(
  changedRuleDocs.length === 0
    ? 'check:doc-review: this PR changes no rule doc.'
    : `check:doc-review: doc-reviewer passed the ${changedRuleDocs.length} rule docs at ${reviewedCommit}.`,
);
