import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {
  GROWTH_LABEL,
  countWords,
  findBudgetProblems,
  findGrowthPastBase,
  findLimit,
  isGrowthApproved,
  type BudgetTable,
  type LabelEvent,
} from './docBudgets.mts';

const TABLE: BudgetTable = {
  caps: [
    {kind: 'a skill', paths: ['.claude/skills/*/SKILL.md'], words: 800},
    {kind: 'the rulebook', paths: ['AGENTS.md'], words: 2500},
  ],
  descriptionCharacters: 600,
  baseline: {'AGENTS.md': 2900},
};

const OWNER = 'Marsuu1994';
const SKILL = '.claude/skills/write-spec/SKILL.md';

describe('countWords', () => {
  it('counts words, leaves fenced code out, and counts a CJK character as half', () => {
    expect(countWords('One two three.\n\n```\nnot these words\n```\n')).toBe(3);
    expect(countWords('四个汉字 and two')).toBe(4);
  });
});

describe('findLimit', () => {
  it("finds a doc's cap by its kind's pattern, a baseline before a cap, and no limit for a page's spec", () => {
    expect(findLimit(TABLE, SKILL)?.words).toBe(800);
    expect(findLimit(TABLE, '.claude/skills/a/b/SKILL.md')).toBeNull();
    expect(findLimit(TABLE, 'AGENTS.md')?.words).toBe(2900);
    expect(findLimit(TABLE, 'design/specs/home.md')).toBeNull();
  });
});

describe('findBudgetProblems', () => {
  it('BUDGET-1: passes a doc at its limit, and fails one a word over', () => {
    expect(
      findBudgetProblems(TABLE, [
        {path: SKILL, words: 800},
        {path: 'AGENTS.md', words: 2900},
      ]),
    ).toEqual([]);
    expect(
      findBudgetProblems(TABLE, [
        {path: SKILL, words: 801},
        {path: 'AGENTS.md', words: 2900},
      ]),
    ).toEqual([expect.objectContaining({path: SKILL})]);
  });

  it("BUDGET-1: fails a doc over its baseline, though the baseline is the branch's own", () => {
    expect(
      findBudgetProblems(TABLE, [{path: 'AGENTS.md', words: 2901}]),
    ).toHaveLength(1);
  });

  it('fails a baseline more than a tenth above its doc, and passes one within a tenth', () => {
    expect(
      findBudgetProblems(TABLE, [{path: 'AGENTS.md', words: 2700}]),
    ).toEqual([]);
    const [stale] = findBudgetProblems(TABLE, [
      {path: 'AGENTS.md', words: 2600},
    ]);
    expect(stale.message).toContain('lower the baseline to 2600');
  });

  it('fails a baseline kept for a doc now under its cap, or for a doc that is gone', () => {
    const [underCap] = findBudgetProblems(TABLE, [
      {path: 'AGENTS.md', words: 2400},
    ]);
    expect(underCap.message).toContain('delete its baseline');
    expect(findBudgetProblems(TABLE, [])).toEqual([
      expect.objectContaining({path: 'AGENTS.md'}),
    ]);
  });
});

describe('findGrowthPastBase', () => {
  it("lists the docs past main's limits, whatever the branch's own table says", () => {
    expect(
      findGrowthPastBase(TABLE, [
        {path: 'AGENTS.md', words: 2950},
        {path: SKILL, words: 700},
        {path: 'design/specs/home.md', words: 9000},
      ]),
    ).toEqual([{path: 'AGENTS.md', words: 2950, limit: 2900}]);
  });
});

describe('isGrowthApproved', () => {
  const lastGrowth = new Date('2026-12-17T10:00:00Z');
  const labeled = (overrides: Partial<LabelEvent> = {}): LabelEvent => ({
    event: 'labeled',
    created_at: '2026-12-17T11:00:00Z',
    label: {name: GROWTH_LABEL},
    actor: {login: OWNER},
    performed_via_github_app: null,
    ...overrides,
  });

  it("BUDGET-2: approves the owner's own label, added after the last growth", () => {
    expect(isGrowthApproved([labeled()], OWNER, lastGrowth)).toBe(true);
  });

  it("refuses a label a cloud session added through the Claude app, under the owner's name", () => {
    expect(
      isGrowthApproved(
        [labeled({performed_via_github_app: {slug: 'claude'}})],
        OWNER,
        lastGrowth,
      ),
    ).toBe(false);
  });

  it('BUDGET-2: refuses a label added before the last commit that grew a doc', () => {
    expect(
      isGrowthApproved(
        [labeled({created_at: '2026-12-17T09:00:00Z'})],
        OWNER,
        lastGrowth,
      ),
    ).toBe(false);
  });

  it('refuses a label someone else added, one taken off again, and another label', () => {
    expect(
      isGrowthApproved(
        [labeled({actor: {login: 'someone'}})],
        OWNER,
        lastGrowth,
      ),
    ).toBe(false);
    expect(
      isGrowthApproved(
        [
          labeled(),
          {
            ...labeled(),
            event: 'unlabeled',
            created_at: '2026-12-17T12:00:00Z',
          },
        ],
        OWNER,
        lastGrowth,
      ),
    ).toBe(false);
    expect(
      isGrowthApproved([labeled({label: {name: 'design'}})], OWNER, lastGrowth),
    ).toBe(false);
  });
});

describe('the budget table', () => {
  it('names every baseline under a cap, so a frozen doc has a kind to come back to', () => {
    const table: BudgetTable = JSON.parse(
      readFileSync('scripts/docBudgets.json', 'utf8'),
    );
    for (const path of Object.keys(table.baseline)) {
      const limit = findLimit({...table, baseline: {}}, path);
      expect(limit, path).not.toBeNull();
    }
  });
});
