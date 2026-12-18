---
paths:
  - "*.md"
  - "**/*.md"
---

# Doc style

The rules every doc in this repository follows, each with an ID. Docs are written for the owner to read; agents read them too.

- **Who uses it**: a session that writes a doc writes by these rules, and a reviewer judges a change by their IDs (AGENTS.md › Subagents).
- **What a script holds**: when an item says `check:docs` holds it, or part of it, the reviewer takes the script's result for that part and judges the rest. The script checks the shape items on the blocks a change adds or edits, and pointers, headings and budgets on every doc.
- **IDs**: they follow `design/specs/README.md` › Items and IDs. A Bad or Good example under an item carries no ID of its own.

## Each doc's job

- **JOB-1** AGENTS.md holds the rules every task needs, and the index of where the rest live.
- **JOB-2** A directory's README holds the rules for its kind of file, or a map of the folder.
- **JOB-3** A spec says what a page does.
- **JOB-4** A skill holds its steps.
- **JOB-5** An agent holds its brief and its verdict.
- **JOB-6** A context file holds pointers only.
- **JOB-7** A file in `.claude/rules/` holds the rules for one kind of file, each with an ID.
- **JOB-8** A skill's or an agent's description says what it does and when to use it, in 600 characters at most. `check:docs` holds the length when a change touches it.
- **JOB-9** Content that isn't this doc's job moves to the doc whose job it is.

## What is true now

- **NOW-1** README Current State and everything under `design/` say what the site is now.
- **NOW-2** What's still open lives in the issues.
- **NOW-3** No work record, no quoted messages, no dates.
- **NOW-4** Where a rule came from lives in its spike and the PR's review log. The full story lives in the PR and the git history.

## Rewrite, don't append

- **EDIT-1** A change rewrites every sentence it makes wrong, in the same change, and deletes what no longer applies.
- **EDIT-2** A new rule rewrites the rule it overlaps instead of adding a second (AGENTS.md › Adding a rule).
- **EDIT-3** Each added sentence says something new, and couldn't join a sentence already there. Length doesn't grow with the diff.
- **EDIT-4** A rewrite keeps every fact and rule the old text held, as sharp as it was.
  - Bad: "ask the owner, who approves the growth" rewritten as "the owner decides, and approves the growth", which drops who asks (BUDGET-2 in its first draft).
  - Good: "the session asks the owner, who approves the growth".
- **EDIT-5** When a PR adds words to a rule doc (`.claude/agents/doc-reviewer.md` › The rule docs), its description says why in a `Doc growth:` line.

## Budget

- **BUDGET-1** Each kind of doc has a word budget, and a doc already over it is frozen at its size (`scripts/docBudgets.json`). `check:docs` holds it.
- **BUDGET-2** A change is never squeezed to fit. If it can't be cut without losing a fact, the session asks the owner, who approves the growth with the `doc-growth` label. `check:doc-growth` holds it.

## Shape

- **SHAPE-1** One heading per topic, one `#` title, and no heading level skipped. `check:docs` holds the levels.
- **SHAPE-2** One bullet per point, `name: description` when it has a name.
  - Bad: one bullet listing seven test helpers with what each does (`test/README.md` before #137).
  - Good: a bullet per helper, nested under `component/`.
- **SHAPE-3** Two list levels at most, and no more than two paragraphs in a row. `check:docs` holds it.
- **SHAPE-4** A paragraph or a bullet is at most 300 characters wide, a CJK character counting 2. `check:docs` holds it.

## Plain words

- **PLAIN-1** Short sentences, one idea each: at most 30 words, a CJK character counting half. `check:docs` holds the length.
- **PLAIN-2** A sentence that holds a list of conditions is split up.
- **PLAIN-3** A sentence says who does what, and when.
- **PLAIN-4** A term gets its meaning the first time it appears.
- **PLAIN-5** Code comments follow PLAIN-1 to PLAIN-4 too.

## One home

- **HOME-1** Every rule has one home, and every other doc points to it. AGENTS.md › Where the rules live names the homes.
- **HOME-2** A pointer reads `File › Heading`, or `File › Heading › bold label`, and finds its heading. `check:docs` holds it.
- **HOME-3** A pointer to an item with an ID names the file and the ID: `.claude/rules/doc-style.md` EDIT-1.

## Examples and exemptions

- **EX-1** A rule gives at most one bad and one good example, both from this repository.
- **EX-2** A block `check:docs` can't hold is exempted on the line before it, with the rule and a reason: `<!-- doc-style: allow <rule> — <reason> -->`.
