# Mars Chu Site Agent Guide

The shared rulebook every agent session loads (Claude Code imports it through `CLAUDE.md`). It holds the rules every task needs, plus an index of where the rest live (`› Workflow › Where the rules live`).

## Project Overview

Mars Chu's personal site and portfolio: a few case studies, each a problem, what made it hard, and how it was solved, plus the product Mars Workbench. A static Next.js site, deployed on Vercel.

## Tech Stack

- Framework: Next.js 16 (App Router), React Compiler on; every page static
- UI: React 19, Tailwind CSS 4 over the site's own theme variables (`design/design-language/`)
- Interactive components: Radix Primitives (`› Styling`)
- Tests: Vitest (unit, and component in Chromium's browser mode on a desktop and a phone screen) + Playwright (e2e: the journeys, both widths, both themes, in Chromium and WebKit)
- Language: TypeScript

## Project Structure

Directory responsibilities only — for concrete file and component names, read the code.

```text
src/
├── app/                           # Routes, the root layout, globals.css (the two themes)
├── content/                       # The site's content: each section's text and metadata, and which figure each case shows
└── components/                    # Two layers (Component placement)
    ├── ui/                        # Primitives that know nothing of the site's content
    └── site/                      # Blocks that take the site's content
e2e/                               # Playwright specs, one per spec doc: its journeys
test/                              # Test conventions (README) and helpers
scripts/                           # Repo checks and the site's own ESLint rules — map in scripts/README.md
reviews/                           # The owner's code reviews, one file per PR — README for people, rules in its AGENTS.md
.claude/                           # Claude Code skills, subagents and their shared context; rules/ holds the doc style; settings.json and hooks/ hold a subagent to its job, remind a session how a spec change is made, and remind it to run doc-reviewer before a push
design/                            # Design docs — what each folder holds is in design/README.md
```

## Workflow

### Session start

Read the design docs only when the task involves a page's content, layout or behaviour; skip them for a copy or style tweak the owner described exactly.

- `design/specs/<page>.md`: what the page shows and does; a section with content of its own has its own doc, which the page's spec points to
- `design/design-language/README.md`: colour, type, visual rules, and the Principles
- the task's GitHub issue: what is decided and what is still open (`› Workflow › Issues`)

Next.js APIs outrun training data: before using a routing, rendering or `next.config` API you haven't checked for this version, read its page in `node_modules/next/dist/docs/`, the docs of the installed version.

A fresh checkout runs `npm install`. Every machine runs the npm that `package.json` pins (`devEngines`), the one CI and Vercel install before anything else (`.github/actions/setup`, `vercel.json`), so the lockfile reads the same everywhere. When npm stops with `EBADDEVENGINES`, run `npm install -g npm@<that version>`, then rerun the command.

### Where the rules live

A rule that only one kind of file needs lives with that file. Read it before you edit:

| Before you edit… | Read first |
| --- | --- |
| a test (`*.unit.test.ts`, `*.component.test.tsx`, `e2e/`, `test/`) | `test/README.md` |
| a mockup (`design/mockup/`) | `design/README.md › Mockups` |
| `reviews/`, or addressing the owner's review on a PR | `reviews/AGENTS.md` |
| a theme, a colour, `globals.css` | `design/design-language/themes.md` |
| visual patterns, how copy reads | `design/design-language/README.md` |
| a drawing (`src/components/site/drawings/`) | `src/components/site/drawings/README.md` |
| a check or a lint rule (`scripts/`) | `scripts/README.md` |
| any doc (a `.md` file) | `.claude/rules/doc-style.md`: Claude Code loads it on its own only when a session edits a doc or reads one in a subfolder, so read it before writing a doc |

### Issues

Open work lives in GitHub issues, never in a file. An agent proposes an issue and waits, and opens it only once the owner approves. Read an issue with `gh issue view <n>` on the owner's machine, or the GitHub tools in a cloud session.

- **An idea keeps one issue** from its first design to its last build. The session that makes a spike or a mockup links to it from the issue.
- **Every PR names its issue**: `Closes #n` when the PR finishes the issue, `Refs #n` when work on it is left.
- **After a `Refs #n` PR merges**, the session checks the issue. When everything it asks for is done, the session closes it; otherwise it comments what is left.
- **Open questions** a PR leaves go on the issue, where the next PR's session reads them. A design handoff's PRs (`› UI Workflow`) carry them in their descriptions instead.

Each issue carries one label:

- `idea`: an idea for later, not scheduled yet. When work on the idea starts, the session moves its issue to `design`.
- `design`: an idea being worked on, from its design to its last build. The owner decides the design fully.
- `enhancement`: a small improvement that needs no design.
- `bug`: something built that is wrong.
- `harness`: a change to how the work is done: the rules, skills, agents, CI checks.

### Talking with the owner

The owner acts only once they understand, so a session answers before it asks for a decision.

- When the owner asks a question, the reply only answers it. It opens with the direct answer, such as yes or no, then explains from the exact point the owner didn't follow.
- The reply ends with "还有问题吗？", and the session waits. The session moves on only when the owner says they understand or states a decision. The reply never ends with a line that hurries the owner to choose, such as "选哪个？".
- The session asks for a decision once, in one decision card or one message. Later replies don't repeat it, remind the owner of it or restate it.
- Each option says what it means, and the owner decides when ready. The session never makes choosing look effortless, such as "全按推荐就行".
- Before the owner answers a decision the session asked for, the session doesn't push or apply any of its options. Pushing first and then writing "更正：已经推了" still rushes the owner.

### Adding a rule

Every rule has one home, and everything else points to it (`.claude/rules/doc-style.md › One home`).

- Code taste and the rules every task needs go in this file.
- A rule for one kind of file goes in that kind's own doc, listed in the table above or in `.claude/rules/doc-style.md › Each kind of doc`. For example, how to write a test goes in `test/README.md`.
- A rule a linter or script can check goes into the tool, with at most one line here.
- Before adding a rule, read the whole doc it goes into for rules it would repeat. Move what they share into one place they all point to, or write only what is new and say which rule the rest follows.

### Spike first for complex tasks

A complex task starts with a spike in `design/spike/`, not code. A task is complex when it has:

- several PRs;
- a new kind of page or content;
- a new dependency;
- a choice with real tradeoffs.

When the owner hasn't asked for a spike, the session asks the owner whether to write one before it starts. Lifecycle and shape: `design/spike/README.md`.

### Subagents

Delegate to a subagent only work whose tool output would outgrow the brief and the report, or, for a reviewer, a read that isn't anchored on the session's own work.

How an agent's file is written: `.claude/rules/doc-style.md › JOB-6`, `.claude/rules/doc-style.md › JOB-10` and `.claude/rules/doc-style.md › JOB-11`.

- `ui-verifier`: the browser check (`› UI Workflow`).
- `write-spec-reviewer`: every change that adds, edits, marks or deletes a spec's items, whether a skill made it (`write-spec`, `spec-and-build`) or not, a harness change included. A build that only drops *(pending)* markers or deletes *(removing)* items doesn't need it.
- `implement-spec-reviewer`: every change that builds, edits or deletes a spec's items in the code, or the tests that hold them. It runs before the push, whether a skill made the change (`implement-spec`, `spec-and-build`) or not.
- `doc-reviewer`: every change to a rule doc, before the push. Which docs are rule docs: `.claude/agents/doc-reviewer.md › The rule docs`. The session fixes every finding before the next round. Once `doc-reviewer` passes, the session writes `Doc review: PASS at <commit>` in the PR description.

## UI Workflow

- **The pages are the source of truth for built UI.** `npm run dev` shows every page as it is.
- **Verification is CI's and the owner's.** CI runs the component suite, and the e2e specs a change needs, on every push, at both widths and in both themes (`test/README.md › e2e`). The owner accepts UI on the Vercel preview.
- **A browser check is the exception.** The session delegates it to the `ui-verifier` subagent with a brief. The session reads its verdict, and opens a screenshot only when it says UNSURE. A change gets one browser check when it has:
  - a layout change: wrapping, overflow, breakpoints;
  - a new figure;
  - a change to a motion, a transition, the browser's Back button or scrolling;
  - the owner's request for one.
- **New UI goes design, spec, implementation.**
  - Design: the session draws a design that isn't built yet as a self-contained HTML mockup in `design/mockup/`, and the owner reviews it until it is decided. The `ui-design` skill holds the steps, and `design/README.md › Mockups` says how a mockup is drawn, linked and deleted.
  - Spec and build, when the decided mockup's spec outline (`design/README.md › Mockups`) has 20 lines or fewer: the `spec-and-build` skill writes the items, the code and the tests in one PR.
  - Spec and build, with more than 20 lines: once the owner asks for a design handoff, the `design-handoff` skill hands them to two cloud child sessions in a row. One opens the spec PR (`write-spec`), the other the implementation PR (`implement-spec`), and the owner accepts both at the end.
- **A change decided in words goes in one PR**, through the `spec-and-build` skill: spec items, code and tests together, checked by both spec reviewers. The skill covers:
  - a change the owner decides in words: what a built page does, a small behaviour that needs no design, or a part of a page taken away;
  - any other task that changes a spec's items with no decided mockup behind it, such as a rule change that rewrites or removes items and their tests.
- **Build it exactly.** Implement the approved mockup exactly (layout, spacing, text, colours, figures, states). If something can't be built as-is, raise it and update the mockup first.

## Documentation Style

Every doc follows `.claude/rules/doc-style.md`: the rules, each with an ID, and which of them a script checks.

## Page structure

- **A route reads its content, shapes it with a pure function when the page needs one, and renders the page.**
  - Content (a case's text, its metadata, which figure it shows) lives in files in `src/content/`, not in components. A page component takes it as props.
  - Whatever is derived runs on every render and never becomes state.
- **Server Components by default**; add `'use client'` only when interactivity requires it, on the smallest component that needs it.
- **Component placement**: `src/components/` has two layers, decided by imports.
  - A component that imports a content type is **site**, and goes in `site/`.
  - Everything else, the primitives reusable on any site, is **ui**. Hard rule: nothing in `ui/` imports a content type.
  - A drawing draws the site's own content, so every drawing lives in `site/drawings/`, whatever it imports.
- **Figures are React SVG components**, not files in `public/`. They are drawn in the theme's variables and fonts, so they follow the theme.
  - A photo or a painting a drawing shows comes from `public/`, and looks the same in both themes.
  - `public/` holds photos, recordings and share images.

## Coding Conventions

### General

- **DRY — one definition per piece of logic, markup or type.**
  - Markup that repeats with only data or colour differences becomes one parameterized sub-component.
  - A colour difference comes from a `Record<Key, string>` of literal Tailwind classes, never a class built from a variable (`` `bg-${accent}` ``), so Tailwind can see every class.
  - Identical type shapes collapse to one, and shapes sharing a core extend a base.
- Each component has a file of its own, named after it (ESLint checks one component per file). Components that belong together go in one kebab-case folder, named for the group. A small block that needs its parent's variables is a render function inside the parent, not a component.
- Props are explicitly typed, preferably with an `interface`.
- **Name things plainly — clear and boring beats short or clever.** A function says what it returns or does. A variable or parameter, callback parameters included, says what it holds. Full words only: `id` and `prev` (setState updater) are fine. ESLint flags single letters, except those `eslint.config.mjs` allows.
- **A workaround is the last resort**: code that only gets around someone else's bug.
  - Before writing one, the session tries a fix in its own code or a newer version of the dependency.
  - A new one goes under For Mars to confirm in the PR description, with what the session tried first.
  - Its comment opens with `Workaround (<whose>):`, says what breaks without it, and links the upstream issue if there is one.
  - Before upgrading a dependency, the session searches for `Workaround (<its name>` and deletes the ones the new version doesn't need.

### Enums

- Use enum constants, never raw strings.
- **Maps are `Record<Enum, T>`; branching is a `switch` whose `default` asserts `never`.** Either way a new enum value fails to compile until it is handled.

### Styling

- Style with Tailwind utility classes, never inline styles. `style` carries only dynamic values, such as a CSS variable or a computed width.
- **A long class list reads by purpose**: it goes through `classNames` (`src/components/ui/classNames.ts`), one group of classes a line, each with a comment saying what it does. A value used in more than one place, or too long to read in a class name, becomes a theme token or an `@utility` in `globals.css` (`shadow-sheet`, `gutter-*`).
- Colours come from the theme's variables, named by role, never hardcoded colours like `text-gray-600`. The variables and what each is for are in `design/design-language/themes.md`.
- **Interactive components use Radix Primitives**, styled with the site's variables. No dialog, menu, toggle or tooltip is written by hand. Each primitive is a package of its own, added by the change that first uses it.
- Icons, when the site needs them, come from one icon package chosen in a spike. Brand marks and figures draw their own SVG.

### Themes

- One theme per page, and one variable contract that every theme declares (`npm run check:themes`, CI): `design/design-language/themes.md`.

### JSX & components

- **Keep the return statement an outline.** Conditional or complex JSX becomes a named render function with access to the component's scope; reusable pieces become sub-components.
- **No magic literals.** Fixed, non-user-facing literals — routes, numbers, durations, style tokens — go into an exported constant in a `constants.ts` next to the component. Copy that a test also reads (a page's heading) lives in a constant or the content file, so the test reads the same string.
- **The site is in English only**, with no i18n library; its copy comes from the decided mockup and reads by `design/design-language/README.md › Principles`. Copy is sentence case; Title Case is for headings only.

## Tooling

- Prettier owns formatting (`.prettierrc.json`), and ESLint owns correctness (`eslint.config.mjs`, with the site's own rules in `scripts/eslint/`).
- What each check and each lint rule checks, and where CI runs it: `scripts/README.md`.
- Which checks to run before a push: `› Version Control › Before every push`.

## Version Control

- **Local sessions** (on the owner's machine): the session makes and stages the changes, summarizes them, and waits for approval. It commits, pushes or takes another outward-facing VCS action only with the owner's explicit permission.
- **Remote sessions** (cloud containers):
  - Push: the session commits and pushes with `git push -u origin <branch>` without asking. The one exception is a change that applies one option of a decision the owner hasn't answered yet (`› Workflow › Talking with the owner`).
  - Open PR: once a PR is open, the session subscribes to its activity and sees it through: red CI and review comments are the session's to fix.
- **Merge**: when the owner approves the merge in a remote session, the session:
  1. merges its open PR with a merge commit. If GitHub refuses, the session says why and stops;
  2. stops watching the PR;
  3. checks the PR's issue when the PR names it with `Refs #n` (`› Workflow › Issues`), then reports the merge in one line;
  4. archives itself. GitHub deletes the merged branch.
- **The owner approves a merge** with **合并**, "merge" or words that mean the same, and the session asks when it isn't sure. The owner asking for a design handoff approves the merge of the design PR too.
- **Branch names say what the PR does**: `<kind>/<what-it-does>`, kebab-case, a few words. A cloud session names its own branch, without asking the owner, instead of the one its system prompt fixes. The kinds:
  - `design/`: a design (`ui-design`).
  - `spike/`: a spike.
  - `build/`: spec items with their code and tests (`spec-and-build`).
  - `spec/`: a spec PR with no code (`write-spec`).
  - `implement/`: the implementation PR that follows a spec PR (`implement-spec`).
  - `harness/`: the rules, skills, agents, hooks or CI checks.
  - `fix/`: a small change that touches no spec item, such as copy or a style.
- **Harness problems are noted, not fixed on the spot.** The harness is the rules, skills, agents, check scripts and CI. A session that finds a problem in it comments on the `Harness notes` issue and goes on with its task, without asking the owner.
  - The owner reads the notes when they have time and decides what to change.
  - What a doc says about the code, such as a README's list of test helpers, is updated with the code, not noted.
  - A note says where the problem is, what happened, the change it suggests, and the PR where the session met it.
  - The session reads the earlier notes first. When one already names the problem, the new note says so, and the session tells the owner in its last report.
  - The session changes the harness on the spot only when the task can't go on without the change, or when the rule would make the work wrong. The owner can also ask for a change.
  - Such a change is the smallest one that works, and the PR description says what it is and why.
- **Before every push**:
  1. The issues: the PR names its issue (`› Workflow › Issues`). When the change alters an issue's plan, the session says so on that issue.
  2. `README.md › Current State`: update it as the comment under its heading says.
  3. If the change alters a rule or what a folder holds, update the doc that says so: AGENTS.md or that folder's README.
  4. Run `npm run format`, then `npm run check` and `npm test`, and `npm run test:e2e` when a page changed.
- **The PR description** lets the owner decide without opening the diff:
  - The description quotes every line the owner is asked to confirm, and every line a rule change rewrites, with its file and section. It quotes each line under `Now:` and `After:`.
  - Everything the owner must decide sits under one `For Mars to confirm` heading (`› Workflow › Talking with the owner`). Each decision under it gives its options and the one the session recommends.
  - Once the owner answers, the session adds `Done in <commit>: <what changed>` under the decision. It never deletes the decision.

## Commands

```bash
npm run dev          # Start the dev server
npm run build        # Production build
npm run check        # The seven static checks to run before a push
npm test             # Unit tests in UTC and Los Angeles time, and component tests in Chromium on both screens (CI)
npm run test:e2e     # Playwright: every page, both widths, both themes, in Chromium and WebKit (CI); reuses a running dev server
```

Every other command, and what each check does: `scripts/README.md`. The test commands: `test/README.md › Commands`.
