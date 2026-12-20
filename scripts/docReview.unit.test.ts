import {describe, expect, it} from 'vitest';
import {
  findReviewProblem,
  findReviewedCommit,
  isRuleDoc,
} from './docReview.mts';

describe('isRuleDoc', () => {
  it('reads AGENTS.md, any README, the .claude docs, the design language and the review rules as rule docs', () => {
    for (const path of [
      'AGENTS.md',
      'README.md',
      'src/components/site/drawings/README.md',
      '.claude/rules/doc-style.md',
      '.claude/skills/write-spec/SKILL.md',
      'design/design-language/themes.md',
      'reviews/AGENTS.md',
    ]) {
      expect(isRuleDoc(path), path).toBe(true);
    }
  });

  it('leaves out a page spec, a spike, a review log, the brainstorm and code', () => {
    for (const path of [
      'design/specs/home.md',
      'design/spike/doc-style-ratchet.md',
      'reviews/pr-149.md',
      'design/brainstorm/README.md',
      'scripts/docStyle.mts',
    ]) {
      expect(isRuleDoc(path), path).toBe(false);
    }
  });
});

describe('findReviewedCommit', () => {
  it('reads the commit from the line, with or without code marks', () => {
    expect(findReviewedCommit('Intro.\n\nDoc review: PASS at 5d2e977\n')).toBe(
      '5d2e977',
    );
    expect(findReviewedCommit('Doc review: PASS at `5d2e977ca8`')).toBe(
      '5d2e977ca8',
    );
  });

  it('reads no commit from a FAIL, or from a line that only mentions a review', () => {
    expect(findReviewedCommit('Doc review: FAIL at 5d2e977')).toBeNull();
    expect(findReviewedCommit('The doc review passed at 5d2e977.')).toBeNull();
  });
});

describe('findReviewProblem', () => {
  const reviewed = {
    changedRuleDocs: ['AGENTS.md'],
    reviewedCommit: '5d2e977',
    isReviewedCommitOnBranch: true,
    ruleDocsChangedSince: [],
  };

  it('passes a PR that changes no rule doc, with or without the line', () => {
    expect(
      findReviewProblem({
        ...reviewed,
        changedRuleDocs: [],
        reviewedCommit: null,
        isReviewedCommitOnBranch: false,
      }),
    ).toBeNull();
  });

  it('passes a review at a commit no rule doc change follows', () => {
    expect(findReviewProblem(reviewed)).toBeNull();
  });

  it('fails a PR that changes a rule doc with no line', () => {
    expect(
      findReviewProblem({
        ...reviewed,
        reviewedCommit: null,
        isReviewedCommitOnBranch: false,
      }),
    ).toMatch(/no "Doc review: PASS at <commit>" line/);
  });

  it('fails a commit that is not on the branch', () => {
    expect(
      findReviewProblem({...reviewed, isReviewedCommitOnBranch: false}),
    ).toMatch(/names no commit on this branch/);
  });

  it('fails a review that a later rule doc change made stale', () => {
    expect(
      findReviewProblem({...reviewed, ruleDocsChangedSince: ['AGENTS.md']}),
    ).toMatch(/changed after 5d2e977/);
  });
});
