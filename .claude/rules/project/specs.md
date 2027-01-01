---
paths:
  - "design/specs/**"
---

# Project specs

What only this site's specs follow. How a spec is written in any project is in `.claude/rules/common/specs.md`.

## Drawings

A drawing that moves gets a spec of its own, such as the Engineering card's Spec-Bound Autonomy drawing:

- Its spec says how it plays (`.claude/rules/common/specs.md › Displayed objects`), and lives in `design/specs/drawings/` (`design/specs/drawings/spec-bound-autonomy-drawing.md`).
- The section's spec names the drawing in its Context and points to the drawing's spec there.

## Reduced motion

What every motion does when the system asks for reduced motion is stated once, in `design/specs/common/reduced-motion.md`.

- A motion or a displayed object gets an item about reduced motion only where it does more than stop or happen at once. The demo video does: it waits for its Play button.
- This section takes the place of the reduced-motion lines in `.claude/rules/common/specs.md › Writing items from a design` and `.claude/rules/common/specs.md › Displayed objects`.

## Content files

The words and facts the site shows live in the files under `src/content/`.

- **Sections' titles and links** come from `src/content/sections.ts`. An item may quote a title with its rail dot's number.
- **`check:spec` holds it**: `check:spec` flags an item with a bold phrase that is a string from a file under `src/content/`, or that holds one as whole words. `sections.ts` is left out.
  - Content an item quotes without bold slips past the check.
  - The items that quoted content when the check began are listed in `scripts/specContentBaseline.json`. The check fails on any other item that quotes content, and on a listed item that no longer does, so the list only shrinks.
  - A listed item drops its content when a change next edits it, and leaves the list in the same PR.

## This project's displayed objects

The displayed objects are:

- every drawing, still or moving;
- the product demo video;
- the motion on the page, such as the background fireworks and About's rainbow and grey wash.

## No accessibility yet

Until the owner sets the accessibility rules (#18), a spec says nothing about screen readers, accessible names, roles or landmarks.
