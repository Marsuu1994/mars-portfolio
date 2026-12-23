# Mars Chu Site Agent Guide

The guide every agent session loads (Claude Code imports it through `CLAUDE.md`). It says what the site is, how to run it, and where the rules live (`› Workflow › Where the rules live`).

## Project Overview

Mars Chu's personal site and portfolio: a few case studies, each a problem, what made it hard, and how it was solved, plus the product Mars Workbench. A static Next.js site, deployed on Vercel.

## Tech Stack

- Framework: Next.js 16 (App Router), React Compiler on; every page static
- UI: React 19, Tailwind CSS 4 over the site's own theme variables (`design/design-language/`)
- Interactive components: Radix Primitives (`.claude/rules/project-code.md › Styling`)
- Tests: Vitest (unit, and component in Chromium's browser mode on a desktop and a phone screen) + Playwright (e2e: the journeys, both widths, both themes, in Chromium and WebKit)
- Language: TypeScript

## Project Structure

Directory responsibilities only — for concrete file and component names, read the code.

```text
src/
├── app/                           # Routes, the root layout, globals.css (the two themes)
├── content/                       # The site's content: each section's text and metadata, and which figure each case shows
└── components/                    # Two layers (Component placement in .claude/rules/project-code.md)
    ├── ui/                        # Primitives that know nothing of the site's content
    └── site/                      # Blocks that take the site's content
e2e/                               # Playwright specs, one per spec doc: its journeys
test/                              # Test helpers — map in test/README.md
scripts/                           # Repo checks and the site's own ESLint rules — map in scripts/README.md
reviews/                           # The owner's code reviews, one file per PR — README for people, rules in .claude/rules/reviews.md
.claude/                           # Claude Code skills, subagents and their shared context; rules/ holds the rules sessions follow; settings.json and hooks/ hold a subagent to its job, remind a session how a spec change is made, and remind it to run doc-reviewer before a push
design/                            # Design docs — what each folder holds is in design/README.md
```

## Workflow

### Session start

Read the design docs only when the task involves a page's content, layout or behaviour; skip them for a copy or style tweak the owner described exactly.

- `design/specs/<page>.md`: what the page shows and does; a section with content of its own has its own doc, which the page's spec points to
- `design/design-language/README.md`: colour, type and visual rules; the Principles are in `design/design-language/principles.md`
- the task's GitHub issue: what is decided and what is still open (`.claude/rules/issues-and-prs.md › Issues`)

Next.js APIs outrun training data: before using a routing, rendering or `next.config` API you haven't checked for this version, read its page in `node_modules/next/dist/docs/`, the docs of the installed version.

A fresh checkout runs `npm install`. Every machine runs the npm that `package.json` pins (`devEngines`), the one CI and Vercel install before anything else (`.github/actions/setup`, `vercel.json`), so the lockfile reads the same everywhere. When npm stops with `EBADDEVENGINES`, run `npm install -g npm@<that version>`, then rerun the command.

### Where the rules live

`paths:` at the top of a file in `.claude/rules/` lists the files its rules are for. The rules every session needs are in the files there with no `paths:`. Claude Code loads them when the session starts:

- `.claude/rules/owner.md`: how a session talks with the owner
- `.claude/rules/issues-and-prs.md`: issues, branches, pushes, merges and PR descriptions
- `.claude/rules/workflow.md`: when to write a spike, how UI is made, and when each subagent runs

A rule that only one kind of file needs lives in a file in `.claude/rules/` with `paths:`, or in a doc beside that kind of file. Read it before you edit:

| Before you edit… | Read first |
| --- | --- |
| code (`.ts`, `.tsx`, `.mts`, `.mjs`, `.css`) | `.claude/rules/code-style.md` and `.claude/rules/project-code.md` |
| a test (`*.unit.test.ts`, `*.component.test.tsx`, `e2e/`, `test/`) | `.claude/rules/tests.md` and `.claude/rules/project-tests.md` |
| a spec (`design/specs/`) | `.claude/rules/specs.md` and `.claude/rules/project-specs.md` |
| a spike (`design/spike/`) | `.claude/rules/spikes.md` |
| a mockup (`design/mockup/`) | `.claude/rules/mockups.md` |
| `reviews/`, or addressing the owner's review on a PR | `.claude/rules/reviews.md` |
| a theme, a colour, `globals.css` | `design/design-language/themes.md` |
| visual patterns, how copy reads | `design/design-language/README.md`, `design/design-language/principles.md` |
| a drawing (`src/components/site/drawings/`) | `src/components/site/drawings/README.md` |
| a check or a lint rule (`scripts/`) | `scripts/README.md` |
| a rule, to add or change one | `.claude/rules/adding-a-rule.md` |
| any doc (a `.md` file) | `.claude/rules/doc-style.md`: Claude Code loads it on its own only when a session edits a doc or reads one in a subfolder, so read it before writing a doc |

### Where built UI shows

The site's pages show all built UI: `npm run dev`, then `http://localhost:3000/`, with no database and no sign-in. The theme follows `colorScheme`: `light` is paper, `dark` is ink. No other change needs a browser check than those in `.claude/rules/workflow.md › UI Workflow`.

### Shared harness

`mars-harness` holds the files projects share, at the same paths. `.claude/harness-version` names the last synced commit. The site's facts go here or in `.claude/rules/project-*.md`, never in a shared file. For 「同步 harness」, follow [its README](https://github.com/Marsuu1994/mars-harness#readme).

## Documentation Style

Every doc follows `.claude/rules/doc-style.md`: the rules, each with an ID, and which of them a script checks.

## Commands

```bash
npm run dev          # Start the dev server
npm run build        # Production build
npm run check        # The seven static checks to run before a push
npm test             # Unit tests in UTC and Los Angeles time, and component tests in Chromium on both screens (CI)
npm run test:e2e     # Playwright: every page, both widths, both themes, in Chromium and WebKit (CI); reuses a running dev server
```

Every other command, and what each check does: `scripts/README.md`. The test commands: `test/README.md › Commands`.
