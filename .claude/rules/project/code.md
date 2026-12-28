---
paths:
  - "**/*.{ts,tsx,mts,mjs,css}"
---

# Project code

What only this site's code follows. How code is written in any project is in `.claude/rules/common/code-style.md`.

## Page structure

- **A route reads its content, shapes it with a pure function when the page needs one, and renders the page.**
  - Content (a case's text, its metadata, which figure it shows) lives in files in `src/content/`, not in components. A page component takes it as props.
  - Whatever is derived runs on every render and never becomes state.
- **Component placement**: `src/components/` has two layers, decided by imports.
  - A component that imports a content type is **site**, and goes in `site/`.
  - Everything else, the primitives reusable on any site, is **ui**. Hard rule: nothing in `ui/` imports a content type.
  - A drawing draws the site's own content, so every drawing lives in `site/drawings/`, whatever it imports.
- **Figures are React SVG components**, not files in `public/`. They are drawn in the theme's variables and fonts, so they follow the theme.
  - A photo or a painting a drawing shows comes from `public/`, and looks the same in both themes.
  - `public/` holds photos, recordings and share images.

## Styling

- **A long class list reads by purpose**: it goes through `classNames` (`src/components/ui/classNames.ts`), one group of classes a line, each with a comment saying what it does. A value used in more than one place, or too long to read in a class name, becomes a theme token or an `@utility` in `globals.css` (`shadow-sheet`, `gutter-*`).
- Which colour variables there are, and what each is for: `design/design-language/themes.md`.
- **Interactive components use Radix Primitives**, styled with the site's variables. No dialog, menu, toggle or tooltip is written by hand. Each primitive is a package of its own, added by the change that first uses it.
- The site has no icon package yet. When it needs icons, a spike chooses one.

## Themes

- How a theme is declared, and what a colour change updates: `.claude/rules/common/design.md › Colour and themes` and `.claude/rules/project/design.md › Themes`.

## Copy

- **The site is in English only**, with no i18n library.

## Tooling

- The site's own ESLint rules are in `scripts/eslint/`.
- What each check and each lint rule checks, and where CI runs it: `scripts/README.md`.
- Which checks to run before a push: `.claude/rules/common/issues-and-prs.md › Version Control › Before every push`.
