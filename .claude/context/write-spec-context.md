> Adapted from `mars-workbench`@`3f741cc`; the site has no Design Console and no data layer.

# Write spec context

What the `write-spec` and `spec-and-build` skills and the `write-spec-reviewer` agent read. The skills read this file to write a page's spec change from a decided design or from the owner's words, and the agent reads it to check that change.

This file points to where each rule lives (`AGENTS.md › Adding a rule`) and says how to read the inputs. What the skills and the agent each do is in their own files.

## The standard

- `design/specs/README.md`, in full. A spec change from a design is written and checked against `design/specs/README.md › Spec v2`, `design/specs/README.md › Items and IDs`, `design/specs/README.md › Content`, `design/specs/README.md › Writing items from a design` and `design/specs/README.md › What a spec doesn't say`.
- `.claude/rules/doc-style.md`, for how the items read.

## The inputs

- **The page's spec**, `design/specs/<page>.md`, and `npm run check:spec -- --list <page>`, which prints each item with where it stands and the tests holding it.
- **The decided mockup**, `design/mockup/mockup-<area>.html`: its drawing, decisions, notes and spec outline. Strip the HTML tags with a short script instead of reading the whole file. Only the notes and the outline count, not the code (`design/README.md › Mockups`).
- **Or, with no mockup, the owner's words** (the `spec-and-build` skill): the messages in which the owner decided the change, quoted. They take the decided mockup's place in `design/specs/README.md › Writing items from a design`: the items come from them, and what they leave open is a question.
- **The design PR's review log**, `reviews/pr-<NNN>.md`, and the design's issue and the `feature-spec` issue: what the owner decided in words that the drawing doesn't show.
- **The owner's answers in the session** that the review log doesn't hold yet, and **the questions still open for the owner**.
- **The change**: `git diff <base> -- design/specs/<page>.md`, where the base is usually `main`.
