# Scripts

The repository's checks: what each one checks, where CI runs it, and where the rules it checks live. One more command writes a brief for `doc-reviewer`. Each is an npm script in `package.json`.

## Before a push

`npm run check` runs the seven static checks in a row and stops at the first that fails: `format:check`, `lint`, `typecheck`, `knip`, `check:themes`, `check:spec` and `check:docs`. What else a push needs: `.claude/rules/common/issues-and-prs.md › Version Control › Before every push`.

## The checks

CI runs each of these as a job of `.github/workflows/ci.yml`, on every push:

- `format:check`: the code is formatted as Prettier's `.prettierrc.json` says. Prettier leaves Markdown and `design/` alone. `npm run format` fixes what it finds.
- `lint`: ESLint, by `eslint.config.mjs` (`› ESLint`).
- `typecheck`: `tsc --noEmit`.
- `knip`: no unused files, exports or dependencies, by `knip.jsonc`.
- `check:themes`: both themes declare the same CSS variables (`.claude/rules/common/design.md › Colour and themes`).
- `check:spec`: every item in a spec is held by a test that names it (`.claude/rules/common/specs.md`). No item quotes the site's content (`.claude/rules/project/specs.md › Content files`), except those in `specContentBaseline.json`. `npm run check:spec -- --list <page>` lists each item's tests.
- `check:docs`: every doc follows `.claude/rules/common/doc-style.md`. It checks the shape of every block a branch changes, and every doc's pointers, headings and budget. It also fails when a rule that a doc-style script checks has no test that names it.

These run in workflows of their own, when a pull request opens, gets a push or has its description edited:

- `check:doc-review` (`doc-review.yml`): a PR that changes a rule doc (`.claude/agents/doc-reviewer.md › The rule docs`) says `doc-reviewer` passed it, at a commit that no rule doc change follows. After a `PASS once replaced`, only the replacements the description lists may follow (`.claude/agents/doc-reviewer.md › The report`).
- `check:doc-growth` (`doc-growth.yml`): a doc past main's budget (`docBudgets.json`) has the owner's approval line in the PR description.
- `check:mockup-links` (`mockup-links.yml`): every mockup a PR changes is linked from its description, and its freshness script is the one in `mockup-latest.html` (`.claude/rules/common/mockups.md`).

`check:review-log` (`review-log.yml`) runs on every push and on each review the owner submits. Every review of the owner's has its entry in `reviews/` (`.claude/rules/common/reviews.md`).

Run locally, `check:doc-review` and `check:doc-growth` read the PR description from `PR_BODY`. `check:mockup-links` and `check:review-log` need `GITHUB_REPOSITORY` and `PR_NUMBER`.

## The brief for doc-reviewer

`npm run brief:doc-review` writes the brief for a `doc-reviewer` round to a file and prints its path, with a blank for each part only the session knows (`.claude/agents/doc-reviewer.md › The brief`). With `-- --since <commit>`, it lists only the lines the branch changed after that commit.

## Tests

How a test is written, and which layer tests what: `.claude/rules/common/tests.md`. What each test command runs: `test/README.md › Commands`.

- CI runs the unit and the component tests as two jobs.
- On a branch, CI runs only the e2e specs that the branch's changes need (`.claude/rules/project/tests.md › e2e`).

## ESLint

`eslint.config.mjs` adds these rules to Next.js's own:

- no `any`;
- no `console.log`, while `console.error` and `console.warn` are allowed;
- named exports and `const` arrow components, except in Next.js convention files;
- one component per file;
- no single-letter names, except the ones `eslint.config.mjs` allows;
- every promise awaited;
- destructuring: when two or more properties of one of the site's own data objects are read, they are destructured instead of repeating `obj.a`, `obj.b`. What the rule leaves alone (library and live objects, enums, constant groups) is in `scripts/eslint/destructureData.mts`;
- a drawing's firm line colours only in `firmPen(...)` (`.claude/rules/project/drawings.md › Lines`).

The last two are the site's own rules, each in `scripts/eslint/` with its unit test.
