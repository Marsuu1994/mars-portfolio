# Design Docs

The site's design: what it looks like, why, and what is still open. The code lives in `src/`; the design source of truth lives here until a design is built, and the site's pages after.

> **`brainstorm/` is not part of building the site.** It is the owner's application brainstorm — the narrative, the sessions, the source material — kept in this repository for convenience. Nothing in the site's code or rules depends on it; its own rules are in `brainstorm/AGENTS.md`.

## What lives where

| Path | Purpose |
| --- | --- |
| [design-language/](./design-language/README.md) | Colour, type, motifs, the shape of drawings, motion and the owner's Principles every design is judged by; the two themes' variables in [themes.md](./design-language/themes.md). |
| [specs/](./specs/README.md) | One spec per page, or per section with content of its own, or per drawing that moves (in `drawings/`), in spec v2; how a spec is written is its README. |
| [spike/](./spike/README.md) | Point-in-time proposals for open questions; lifecycle and shape in its README. Implemented spikes move to [spike/archived/](./spike/archived/). |
| [mockup/](./mockup/) | Self-contained HTML mockups of designs **not yet built** (see Mockups below). |
| [brainstorm/](./brainstorm/README.md) | The application brainstorm — not part of the site (see the note above). |

## Mockups

> Adapted from `mars-workbench`@`3f741cc` `design/README.md` › Mockups; the link and freshness rules from `mars-workbench`@`368bed5`.

A file in `mockup/` is a design that isn't built yet: a full, self-contained HTML document, with a doctype and a viewport tag so it shows at phone width on a phone, inline styles and no shared stylesheets. It has four tabs, floating at the bottom of the screen: the design itself, its decisions, its notes, and its spec outline (below). Each tab is a whole page; switching swaps the page.

- Name it `mockup/mockup-<area>.html` from the first draft and keep that name through every round, so its link never changes; link it from its spike and its issue.
- Link it in its PR's description, rendered through raw.githack (the repository is public, no sign-in): `https://raw.githack.com/Marsuu1994/mars-portfolio/<branch>/design/mockup/<file>.html`. The Mockup links check (`npm run check:mockup-links`) fails while a mockup the PR changes isn't linked, and prints the line to paste.
- Put the freshness script in its `<head>` — the `<script data-mockup-latest>` block of any current mockup, copied as is. With no mockup in the folder, take it from the last one in the history: `git show 156e82e:design/mockup/mockup-home-skeleton.html`. A branch link on raw.githack can serve a copy minutes old; the script moves the page to the newest commit's link, which never goes stale, so the description's branch link always opens the latest round. The Mockup links check fails a changed mockup without it.
- When the owner has to choose, draw every option side by side, each at desktop and phone width where the design needs both. Rank them by `design-language/README.md` › Principles, and say which you recommend.
- Back a choice with research: how others solve it, each point with its source.
- A mockup is the visual reference for a design. Its notes list every behaviour the design adds, especially each motion: what starts it, how long it lasts, and how many show at once. Only what the notes list is part of the design. Whatever else the mockup's code happens to do doesn't count.
- A mockup has a decisions tab (决策): each round's choices and trade-offs, the newest round first. A round names what the owner picked, what was dropped and why, and what is still open, so the owner can re-orient from the mockup alone. It records what the dropped options were, since the drawing keeps only the chosen one. The review log in `reviews/` still records each round, as `reviews/AGENTS.md` says.
- A mockup has a spec outline (spec 大纲), in Chinese with English terms for product and technical words, like the spikes. It lists the spec's Context, then each area's items, one line each. Behaviour the drawing can't show, like an order or an edge case, is decided here. The owner reviews it together with the drawing. Once the design is decided, `write-spec` turns each line into an item.
- Write the narrative (notes, labels, research) in Chinese with English terms, like the spikes; the site's own copy on the drawn pages stays English.
- Once the owner picks, the mockup keeps only the chosen design — the rest stay in its history. A pick is not approval: a design is decided — `final version · decided <date>` at the top — only after the owner approves it in so many words.
- New UI goes design → spec → implementation (AGENTS.md › UI Workflow), walked by the `ui-design`, `write-spec` and `implement-spec` skills.
- Once a design is fully built, its mockup is deleted: the site's pages are its source of truth from then on.

## App README

The repo-root [README.md](../README.md) holds the site's **Current State**.
