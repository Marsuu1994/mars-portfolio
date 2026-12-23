---
paths:
  - "design/specs/**"
---

# Project specs

What only this site's specs follow, and not the other projects'. How a spec is written in any project is in `.claude/rules/specs.md`.

## Drawings

A drawing that moves gets a spec of its own, such as the Engineering card's Spec-Bound Autonomy drawing:

- Its spec says how it plays (`.claude/rules/specs.md › Displayed objects`), and lives in `design/specs/drawings/` (`design/specs/drawings/spec-bound-autonomy-drawing.md`).
- The section's spec names the drawing in its Context and points to the drawing's spec there.

## Content files

The words and facts the site shows live in the files under `src/content/`.

- **Sections' titles and links stay**: an item may quote a section's title, with or without its rail dot's number, and its link in the header. They all come from `src/content/sections.ts`.
- **`check:spec` holds it**: `check:spec` flags an item with a bold phrase that is a string from a file under `src/content/`, or that holds one as whole words. `sections.ts` is left out.
  - Content an item quotes without bold slips past the check. The `write-spec-reviewer` agent catches it.
  - The items that quoted content when the check began are listed in `scripts/specContentBaseline.json`. The check fails on any other item that quotes content, and on a listed item that no longer does, so the list only shrinks.
  - A listed item drops its content when a change next edits it, and leaves the list in the same PR.

## This project's displayed objects

The displayed objects are:

- every drawing, still or moving;
- the product demo video;
- the motion on the page, such as the background fireworks and About's rainbow and grey wash.

## No accessibility yet

Until the owner sets the accessibility rules (#181), a spec says nothing about screen readers, accessible names, roles or landmarks.
