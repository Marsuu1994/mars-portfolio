---
paths:
  - "**/*.{ts,tsx,mts,mjs,css}"
---

# Site code

What only this site's code follows. How code is written in any project is in `.claude/rules/common/code-style.md`.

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

## Next.js

Next.js APIs outrun training data: before using a routing, rendering or `next.config` API you haven't checked for this version, read its page in `node_modules/next/dist/docs/`, the docs of the installed version.

## Styling

- Style with Tailwind utility classes, never inline styles. `style` carries only dynamic values, such as a CSS variable or a computed width.
- **A long class list reads by purpose**: it goes through `classNames` (`src/components/ui/classNames.ts`), one group of classes a line, each with a comment saying what it does. A value used in more than one place, or too long to read in a class name, becomes a theme token or an `@utility` in `globals.css` (`shadow-sheet`, `gutter-*`).
- Colours come from the theme's variables, named by role, never hardcoded colours like `text-gray-600`. The variables and what each is for are in `design/design-language/themes.md`.
- **Interactive components use Radix Primitives**, styled with the site's variables. No dialog, menu, toggle or tooltip is written by hand. Each primitive is a package of its own, added by the change that first uses it.
- Icons, when the site needs them, come from one icon package chosen in a spike. Brand marks and figures draw their own SVG.

## Themes

- One theme per page, and one variable contract that every theme declares (`npm run check:themes`, CI): `design/design-language/themes.md`.

## Copy

- **The site is in English only**, with no i18n library; its copy comes from the decided mockup and reads by `design/design-language/README.md › Principles`. Copy is sentence case; Title Case is for headings only.

## Tooling

- Prettier owns formatting (`.prettierrc.json`), and ESLint owns correctness (`eslint.config.mjs`, with the site's own rules in `scripts/eslint/`).
- What each check and each lint rule checks, and where CI runs it: `scripts/README.md`.
- Which checks to run before a push: `.claude/rules/common/issues-and-prs.md › Version Control › Before every push`.
