# Mars Chu Site Agent Guide

The shared rulebook every agent session loads (Claude Code imports it through `CLAUDE.md`). It holds the rules every task needs, plus an index of where the rest live (Workflow › Where the rules live).

> Adapted from `mars-workbench`@`3f741cc` `AGENTS.md`. The site is front-end only: the product's Layers, Data & State and i18n rules are left out, and come back from there if the site ever gets data. Every file copied from `mars-workbench` says so at its top, naming the commit it came from; `package.json`, `tsconfig.json`, `.prettierrc.json` and `.nvmrc`, which can't hold a comment, are copied too. When the product's harness improves, port what applies here and update the commit the file names.

## Project Overview

Mars Chu's personal site and portfolio: a few case studies, each a problem, what made it hard, and how it was solved, plus the product Mars Workbench. A static Next.js site, deployed on Vercel.

## Tech Stack

- Framework: Next.js 16 (App Router), React Compiler on; every page static
- UI: React 19, Tailwind CSS 4 over the site's own theme variables (`design/design-language/`)
- Interactive components: Radix Primitives (Styling)
- Tests: Vitest (unit, and component in Chromium's browser mode on a desktop and a phone screen) + Playwright (e2e: the journeys, both widths, both themes, in Chromium and WebKit)
- Language: TypeScript

## Project Structure

Directory responsibilities only — for concrete file and component names, read the code.

```text
src/
├── app/                           # Routes, the root layout, globals.css (the two themes)
└── components/                    # Two layers (Component placement)
    ├── ui/                        # Primitives that know nothing of the site's content
    └── site/                      # Blocks that take the site's content
e2e/                               # Playwright specs, one per spec doc: its journeys
test/                              # Test conventions (README) and helpers
scripts/                           # Repo checks run in CI: the theme contract, the review log, the mockup links, spec coverage, the doc style, the site's own ESLint rules
reviews/                           # The owner's code reviews, one file per PR — README for people, rules in its AGENTS.md
.claude/                           # Claude Code skills (ui-design, write-spec, implement-spec, change-spec, design-handoff), subagents and their shared context; settings.json and hooks/ hold a subagent to its job and remind a session how a spec change is made
design/                            # Design docs — index in design/README.md
├── design-language/               # The two themes, type, motifs, and the owner's Principles
├── specs/                         # One spec per page, per section with content of its own, or per drawing that moves (drawings/); common/ for a part several sections share; spec v2
├── spike/                         # Spikes for open questions; archived/ = implemented
├── mockup/                        # Self-contained HTML mockups of designs not yet built
└── brainstorm/                    # The application brainstorm: not part of the site (design/README.md)
```

## Workflow

### Session start

Read the design docs only when the task involves a page's content, layout or behaviour; skip them for a copy or style tweak the owner described exactly.

- `design/specs/<page>.md`: what the page shows and does; a section with content of its own has its own doc, which the page's spec points to
- `design/design-language/README.md`: colour, type, visual rules, and the Principles
- the task's GitHub issue: what is decided and what is still open (Workflow › Issues)

Next.js APIs outrun training data: before using a routing, rendering or `next.config` API you haven't checked for this version, read its page in `node_modules/next/dist/docs/`, the docs of the installed version.

A fresh checkout runs `npm install`. Every machine runs the npm that `package.json` pins (`devEngines`), the one CI and Vercel install before anything else (`.github/actions/setup`, `vercel.json`), so the lockfile reads the same everywhere: when npm stops with `EBADDEVENGINES`, run `npm install -g npm@<that version>`, then rerun the command. `design/brainstorm/` is never read for a site task unless the owner points to it.

### Where the rules live

A rule that only one kind of file needs lives with that file. Read it before you edit:

| Before you edit… | Read first |
| --- | --- |
| a test (`*.unit.test.ts`, `*.component.test.tsx`, `e2e/`, `test/`) | `test/README.md` |
| a spike (`design/spike/`) | `design/spike/README.md` |
| a spec (`design/specs/`) | `design/specs/README.md` |
| a mockup (`design/mockup/`) | `design/README.md` › Mockups |
| `reviews/`, or addressing the owner's review on a PR | `reviews/AGENTS.md` |
| a theme, a colour, `globals.css` | `design/design-language/themes.md` |
| visual patterns, how copy reads | `design/design-language/README.md` |
| `design/brainstorm/` | `design/brainstorm/AGENTS.md` |
| a drawing (`src/components/site/drawings/`) | `src/components/site/drawings/README.md` |

### Issues

Open work lives in GitHub issues, one per thing to do, never in a file. An issue is opened only when the owner approves it; an agent proposes one and waits, and never opens one on its own. A PR names the issue it closes (`Closes #n`), and a spike or a mockup is linked from its issue. Read an issue with `gh issue view <n>` on the owner's machine, or the GitHub tools in a cloud session.

Each issue carries one label:

- `design`: a design or a spike. The owner decides it fully.
- `feature-spec`: writing a decided design into its page's spec.
- `feature-implement`: building spec items, or another change whose design is settled.
- `enhancement`: a small improvement that needs no design.
- `question`: an open question for the owner.
- `harness`: a change to how the work is done: the rules, skills, agents, CI checks.

New UI runs through three issues in order, each closed by its own PR: `design`, then `feature-spec`, then `feature-implement` (UI Workflow). The open questions a step leaves travel on the next step's issue. A design handoff (UI Workflow) opens the spec and implementation issues only when the owner asks, and its PRs carry the open questions instead.

### Adding a rule

Every rule has one home, and everything else points to it: code taste and the rules every task needs live in this file, and a rule only one kind of file needs lives where the table above says. A skill, a subagent or a `.claude/context/` file points to a rule's home and never restates it. A rule a linter or script can check goes into the tool, with at most one line here. A rule that overlaps an existing one rewrites that rule instead of adding a second. Before adding a rule, read the whole doc it goes into for rules it would repeat: move what they share into one place they all point to, or write only what is new and say which rule the rest follows (a sub-ID is an ID for a bullet, and follows the rules for IDs).

### Spike first for complex tasks

A complex task — several PRs, a new kind of page or content, a new dependency, or a choice with real tradeoffs — starts with a spike in `design/spike/`, not code. Lifecycle and shape: `design/spike/README.md`.

### Subagents

Delegate to a subagent only work whose tool output would outgrow the brief and the report, or, for a reviewer, a read that isn't anchored on the session's own work.

An agent's brief lives in its own file, under the heading The brief. Its description says only what it does and when to use it, in 600 characters at most.

- `ui-verifier`: the browser check (UI Workflow).
- `write-spec-reviewer`: every change to a spec in `design/specs/` that adds, edits, marks or deletes an item, whether a skill made it (`write-spec`, `change-spec`) or not, such as a harness change that rewrites items under a new rule.
- `implement-spec-reviewer`: every change that builds, edits or deletes spec items or the tests that hold them, whether a skill made it (`implement-spec`, `change-spec`) or not, before the push.
- `doc-reviewer`: every change to a rule doc, before the push. Which docs are rule docs: `.claude/agents/doc-reviewer.md` › The rule docs.

A change that touches a spec's items runs both reviewers before the push, with no exception for a small or harness change.

## UI Workflow

- **The pages are the source of truth for built UI.** There is no separate console: `npm run dev` shows every page as it is.
- **Verification is CI's and the owner's; a browser check is the exception.** CI runs the component and e2e suites on every push — both widths, and every page's journeys in both themes — and the owner accepts UI on the Vercel preview. A layout change (wrapping, overflow, breakpoints), a new figure, or the owner's request gets one browser check, delegated to the `ui-verifier` subagent with a brief; read its verdict, and open a screenshot only when it says UNSURE.
- **New UI goes design, spec, implementation.**
  - Design: a design that isn't built yet is drawn as a self-contained HTML mockup in `design/mockup/` and reviewed by the owner until it is decided (`design/README.md` › Mockups). The `ui-design` skill walks it. After every push that changes a mockup, a cloud session links it in the PR description and gives the same raw.githack link in its reply, so the owner can open the newest round with a tap in the Claude app on a phone; it doesn't send the mockup's file into the conversation.
  - Spec: the `write-spec` skill writes the design's items into the page's spec, marked *(pending)* (`design/specs/README.md`), and the `write-spec-reviewer` agent checks them.
  - Implementation: the `implement-spec` skill builds the items and their tests, and the `implement-spec-reviewer` agent checks them before the push.
  - Handoff: when the owner calls a design decided and asks for it, the `design-handoff` skill hands the spec and the implementation to two cloud child sessions in a row, and the owner accepts both PRs at the end.
- **A change decided in words goes in one PR.** When the owner changes what a built page does, adds a small behaviour that needs no design, or takes part of a page away, and says so in words, the `change-spec` skill writes the spec items, the code and the tests together, and both spec reviewers check them. The same skill runs whenever any other task changes a spec's items with no decided mockup behind it, such as a rule change that rewrites or removes items and their tests.
- **Build it exactly.** Implement the approved mockup exactly (layout, spacing, text, colours, figures, states); if something can't be built as-is, raise it and update the mockup first. Once the design is fully built, delete its mockup.

## Documentation Style

Docs are written for the owner to read; agents read them too.

- **Each doc has one job**:
  - AGENTS.md: the rules every task needs, and the index of where the rest live.
  - A directory's README: the rules for its kind of file, or a map of the folder.
  - A spec: what a page does.
  - A skill: its steps.
  - An agent: its brief and its verdict.
  - A context file: pointers only.
  - Content that isn't this doc's job moves to the doc whose job it is.
- **Say what is true now**:
  - README Current State and everything under `design/` say what the site is now.
  - What's still open lives in the issues.
  - No work record, no quoted messages, no dates.
  - Where a rule came from lives in its spike and the PR's review log; the full story lives in the PR and the git history.
- **Rewrite, don't append**:
  - Change the sentence that is now wrong, and delete what no longer applies.
  - A new rule rewrites the one it overlaps (› Adding a rule).
  - Length doesn't grow with the diff.
  - When a PR adds words to a rule doc, its description says why in a `Doc growth:` line.
- **Headings and bullets**:
  - One heading per topic.
  - One bullet per point, `name: description` when it has a name.
  - Two list levels at most, and no more than two paragraphs in a row.
- **Plain words**:
  - Short sentences, one idea each: a sentence that holds a list of conditions is split up.
  - Say who does what and when.
  - Give a term its meaning the first time it appears.
  - Code comments follow this too.
- **One home per rule.** Elsewhere, point to it: `File › Heading`, or `File › Heading › bold label`.
- **Bad and good from this repo**, one pair per rule at most.
- **Each doc has a word budget** (`scripts/docBudgets.json`):
  - Never squeeze a change to fit it.
  - If it can't be cut without losing a fact, ask the owner, who approves the growth with the `doc-growth` label.
- **`npm run check:docs` holds the shape**:
  - It checks every block a change adds or edits, every doc's pointers, heading levels and budget, and a skill's or agent's description at 600 characters (CI).
  - A block it can't hold is exempted on the line before it, with the rule and a reason: `<!-- doc-style: allow <rule> — <reason> -->`.

Bad: one bullet listing seven test helpers with what each does (`test/README.md` before #137). Good: a bullet per helper, nested under `component/`.

## Page structure

- **A route reads its content, shapes it with a pure function when the page needs one, and renders the page.** Content (a case's text, its metadata, its figure) lives in files under `src/`, not in components; a page component takes it as props. Whatever is derived runs on every render and never becomes state.
- **Server Components by default**; add `'use client'` only when interactivity requires it, on the smallest component that needs it.
- **Component placement** — `src/components/` has two layers, decided by imports: a component that imports a content type is **site** → `site/`; everything else — primitives reusable on any site — is **ui**. Hard rule: nothing in `ui/` imports a content type. A drawing draws the site's own content, so every drawing lives in `site/drawings/`, whatever it imports.
- **Figures are React SVG components**, not files in `public/`: drawn in the theme's variables and fonts, they follow the theme; a photo or a painting a drawing shows comes from `public/` and looks the same in both themes. Content names a drawing by its key, and `site/drawings/` draws it. `public/` holds photos, recordings, share images and the fonts (`public/fonts/`, each with its licence).
- **If the site ever needs data**, it brings back `mars-workbench`'s Layers (actions → services → DAL) through a spike first.

## Coding Conventions

### General

- **DRY — one definition per piece of logic, markup or type.** Markup that repeats with only data or colour differences becomes one parameterized sub-component; a colour difference comes from a `Record<Key, string>` of literal Tailwind classes (never `` `bg-${accent}` `` — Tailwind can't see it). Identical type shapes collapse to one, and shapes sharing a core extend a base.
- **Components that belong together share a kebab-case folder** named for the group, each in a file named after it (one component per file is linted; a one-off block that needs the parent's scope is a render function instead).
- Props are explicitly typed, preferably with an `interface`.
- **Destructure** when two or more properties of one of the site's own data objects are read, instead of repeating `obj.a`, `obj.b`; linted, with what it leaves alone (library and live objects, enums, constant groups) in `scripts/eslint/destructureData.mts`.
- **Name things plainly — clear and boring beats short or clever.** A function says what it returns or does; a variable or parameter — callback parameters included — says what it holds. Full words only: `id` and `prev` (setState updater) are fine, single letters are linted (allowed ones in `eslint.config.mjs`).
- **A workaround is fine, but marked.** Code that exists only to get around someone else's bug or quirk opens its comment with `Workaround (<whose>):`, says what goes wrong without it, and links the upstream issue when there is one.

### Enums

- Use enum constants, never raw strings.
- **Maps are `Record<Enum, T>`; branching is a `switch` whose `default` asserts `never`.** Either way a new enum value fails to compile until it is handled.

### Styling

- Tailwind utility classes, no inline styles — `style` only carries dynamic values (a CSS variable, a computed width).
- **A long class list reads by purpose**: it goes through `classNames` (`src/components/ui/classNames.ts`), one group of classes a line, each with a comment saying what it does. A value used in more than one place, or too long to read in a class name, becomes a theme token or an `@utility` in `globals.css` (`shadow-sheet`, `gutter-*`).
- Colours come from the theme's variables, named by role, never hardcoded colours like `text-gray-600`; the variables and what each is for are in `design/design-language/themes.md`.
- **Interactive components use Radix Primitives**, styled with the site's variables; no hand-rolled dialog, menu, toggle or tooltip. Each primitive is a package of its own, added by the change that first uses it.
- Icons, when the site needs them, come from one icon package chosen in a spike; brand marks and figures draw their own SVG.

### Themes

- One theme per page, and one variable contract that every theme declares (`npm run check:themes`, CI): `design/design-language/themes.md`.

### JSX & components

- **Keep the return statement an outline.** Conditional or complex JSX becomes a named render function with access to the component's scope; reusable pieces become sub-components.
- **No magic literals.** Fixed, non-user-facing literals — routes, numbers, durations, style tokens — go into an exported constant in a `constants.ts` next to the component. Copy that a test also reads (a page's heading) lives in a constant or the content file, so the test reads the same string.
- **The site is in English only**, with no i18n library; its copy comes from the decided mockup and reads by `design/design-language/README.md` › Principles. Copy is sentence case; Title Case is for headings only.

## Tooling

- **Prettier owns formatting** (`.prettierrc.json`; code only — Markdown and `design/` are ignored).
- **ESLint owns correctness**; the site's own rules live in `scripts/eslint/`:
  - no `any`;
  - no `console.log` (`console.error` / `warn` allowed);
  - named exports and `const` arrow components (Next.js convention files excepted);
  - one component per file;
  - no single-letter names;
  - every promise awaited;
  - destructuring (Coding Conventions › General);
  - a drawing's firm line colours only in `firmPen(...)` (`src/components/site/drawings/README.md` › Lines).
- **CI runs** `format:check`, `lint`, `typecheck`, `knip`, `check:themes`, `check:spec`, `check:docs`, the Vitest suite and the Playwright suite:
  - On a branch, Playwright runs only the e2e specs its changes need (`test/README.md` › e2e).
  - Run all but Playwright before pushing (Version Control).

## Version Control

- **Local sessions** (on the owner's machine): never commit, push or take another outward-facing VCS action without explicit permission — make and stage the changes, summarize them, and wait for approval.
- **Remote sessions** (cloud containers):
  - Push: the session commits and pushes with `git push -u origin <branch>` without asking.
  - Open PR: once a PR is open, the session subscribes to its activity and sees it through: red CI and review comments are the session's to fix.
  - Merge: when the owner says **合并** (or "merge") in the session, the session:
    1. merges its open PR with a merge commit, once CI is green on the PR's head and there is no conflict; otherwise it says what blocks the merge and stops;
    2. stops watching the PR;
    3. reports the merge in one line;
    4. archives itself. GitHub deletes the merged branch.
- Never commit or push to `main`; changes land through pull requests.
- **Branch names say what the PR does**: `claude/<feature>-<change>`, kebab-case, a few words. A cloud session never uses the branch name its system prompt fixes: it names its branch for what the PR does, without asking the owner.
- **A PR does one thing, small enough to review in one sitting.** Whether a large spec is built in one PR or several is the owner's choice, which the `implement-spec` skill asks for.
- **A harness change** (the rules, skills, agents, CI checks) that a task calls for: the session always asks the owner whether to make it in the current PR or to open an issue for it to be done later, and says which it recommends, unless the owner has already said where.
- **Before every push**:
  1. The issues: the PR names the issue it closes, and an issue whose plan the change alters says so.
  2. README Current State: it stays one line and one table, high level only — each part, its content and its status in a few words; the detail lives in the specs and the PRs. Change a part's row only when what it says is no longer true: a part is added or removed, its content changes, or its status moves (such as `v0 done - pending details` to `v0 done`). Change the status line when a version moves. A spec written but not built, a layout or style change, or a fix leaves both as they are.
  3. AGENTS.md, or a README it indexes: only when a rule or a directory's responsibility changed.
  4. Run `npm run format`, then `lint`, `typecheck`, `knip`, `check:spec`, `check:docs`, `npm test` (and `check:themes` when CSS variables changed); run `npm run test:e2e` when a page changed.
- **Act on submitted reviews only.** A pending review can still change: don't reply to, resolve or push for its comments.

## Commands

```bash
npm run dev          # Start the dev server
npm run build        # Production build
npm run lint         # ESLint (CI)
npm run typecheck    # tsc --noEmit (CI)
npm run knip         # Unused files, exports and dependencies (CI)
npm run format       # Format all code with Prettier
npm run format:check # Verify formatting (CI)
npm run check:themes # Both themes declare the same CSS variables (CI)
npm run check:review-log  # Every owner review on a PR has its entry in reviews/ (CI; GITHUB_REPOSITORY and PR_NUMBER locally)
npm run check:mockup-links  # Every mockup a PR changes is linked from its description, with the freshness script (CI; same env)
npm run check:spec   # Every item in a spec is held by a test that names it (CI); `-- --list <page>` lists each item's tests
npm run check:docs   # The doc style: the shape of every changed block, every doc's pointers, headings and budget (CI)
npm run check:doc-growth  # A doc past main's budget has the owner's doc-growth label (CI; GITHUB_REPOSITORY and PR_NUMBER locally)
npm test             # Unit tests in UTC and Los Angeles time, and component tests in Chromium on both screens (CI)
npm run test:unit    # Unit tests only
npm run test:component  # Component tests only
npm run test:e2e     # Playwright: every page, both widths, both themes, in Chromium and WebKit (CI); reuses a running dev server
```
