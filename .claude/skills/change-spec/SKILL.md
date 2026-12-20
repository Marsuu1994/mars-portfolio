---
name: change-spec
description: Every change to a spec's items that no decided mockup drives — what a built page does, decided in words, or items rewritten under a new rule (a harness change) — the spec's items added or edited in place, every built item the change touches checked, and the code and tests built, all in one PR, reviewed by the write-spec-reviewer and implement-spec-reviewer agents. Use whenever a task adds, edits or deletes an item in `design/specs/` and no decided mockup drives it, whatever the task was opened as: the owner asks to change a built behaviour, add a small behaviour that needs no design, or take part of a page away, and to do it directly (直接做、改一下行为、不用设计); or an issue, a rule or a harness change makes items wrong and they are rewritten or removed with their tests. Not for UI that has to be drawn first (ui-design), not for a decided mockup's items (write-spec, then implement-spec), and not for a change that touches no item: copy, a colour or spacing the owner described exactly, a refactor, or a number a reader can't notice.
---

# Change spec — from the owner's words to items, code and tests in one PR

The `write-spec` and `implement-spec` skills take a decided mockup to a spec PR, then a build PR. This skill takes a change the owner decided in words to one PR: the spec and the code land together, so no item carries a marker, and the owner's words take the mockup's place.

The owner's words are what decides the change: their messages in this session, and the review log of the PR when they wrote on one (`reviews/pr-<NNN>.md`). What they leave open is a question for the owner, asked before the item is written (`.claude/context/write-spec-context.md` › The inputs).

## 1. Read

`.claude/context/write-spec-context.md` and `.claude/context/implement-spec-context.md`, and everything they point to. Each says how the owner's words stand in for a mockup.

## 2. Sort the change

Before writing anything, list, page by page:

- **Added**: the behaviour no item holds yet. Each gets a new ID (`design/specs/README.md` › Items and IDs).
- **Edited and deleted**: the built items the owner's words change or take away. Spec and code land together, so they are edited in place, with no marker (› Items and IDs, a change to an item that's already built).
- **Touched**: the built items the owner's words don't name, but the change makes wrong or narrower, such as an item saying a motion never stops when the change pauses it (› Items and IDs). They are edited too; they are listed apart because nothing asked for them, so only a search finds them and their tests are the ones left behind. Search the page's spec, and the spec of every page the changed components show on, for the behaviour the change reaches: a motion, a state, a part that goes.
- **Not an item**: a number a reader can't notice, such as a frame rate, goes to the design language or the code (› What a spec doesn't say).

With more than 30 items, ask the owner whether to split the change first (`implement-spec` › 2. Plan).

## 3. Write the spec, and review it

1. Write the items by `write-spec` › 2. Write, points 2 to 4, the edited and touched ones included. Drop quoted content (`design/specs/README.md` › Content).
2. Spawn the `write-spec-reviewer` agent with its brief: the spec's path, the owner's words in place of the mockup (each message quoted, with where it is), the review log when there is one, the base to diff against, and the questions left open for the owner. Act on its report as `write-spec` › 3. Review says.

The spec is reviewed before the code, so the tests are written from the words that stand.

## 4. Build

1. The added and edited items: `implement-spec` › 3. Build, a test first for each, seen to fail, then the code.
2. The touched items: read each one's test against its new words, rewrite what no longer proves them, and break the line the item depends on once to see the test turn red (`test/README.md` › Every test). Each break goes on the list `implement-spec` › 4. Review keeps.
3. The deleted items: their tests, and the code only they needed, go with them.
4. If a folder's components changed, update its README so everything it says is true now (`.claude/rules/doc-style.md` › EDIT-1).

## 5. Review and report

`implement-spec` › 4. Review and › 5. Report, with these in the `implement-spec-reviewer` agent's brief: the IDs added, edited, deleted and touched, each under its own heading; the owner's words in place of the mockup; and the breaks, the touched items' among them.

The PR closes the owner's issue when there is one, and opens none (AGENTS.md › Issues). Its description lists the items by the four groups of step 2, and both reviewers' verdicts, round by round.
