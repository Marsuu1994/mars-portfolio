# Design Docs

The site's design: what it looks like, why, and what is still open. The code lives in `src/`; the design source of truth lives here until a design is built, and the site's pages after.

> **`brainstorm/` is not part of building the site.** It is the owner's application brainstorm — the narrative, the sessions, the source material — kept in this repository for convenience. Nothing in the site's code or rules depends on it; its own rules are in `brainstorm/AGENTS.md`.

## What lives where

| Path | Purpose |
| --- | --- |
| [design-language/](./design-language/README.md) | Colour, type, motifs, motion and the owner's Principles every design is judged by; the two themes' variables in [themes.md](./design-language/themes.md). |
| [specs/](./specs/README.md) | One spec per page, or per section with content of its own, in spec v2; how a spec is written is its README. |
| [spike/](./spike/README.md) | Point-in-time proposals for open questions; lifecycle and shape in its README. Implemented spikes move to [spike/archived/](./spike/archived/). |
| [mockup/](./mockup/) | Self-contained HTML mockups of designs **not yet built** (see Mockups below). |
| [mockup-viewer/](./mockup-viewer/) | The page and build script that publish the mockups as one claude.ai artifact, for the owner's phone (Mockups › Viewing on a phone). |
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

### Viewing on a phone

The owner reviews mockups on a phone in the Claude app, through one private claude.ai artifact, the [Mockup Viewer](https://claude.ai/artifact/HgycQErgzqdpivfbdtsTiG). It lists every mockup on `main` and every mockup an open pull request changes, each with its branch and PR, and opens one full screen. On a computer the owner reads the mockups on GitHub or raw.githack instead. The mockup in the repository is always the one worked on; the artifact is only a window onto it.

- After every round that changes a mockup, the session that pushed it rebuilds the viewer and republishes it to the same link, then gives the owner that link. It uploads only what the published viewer doesn't have yet, usually the one mockup it changed; the files it leaves out stay as they were published.
- Rebuild with `design/mockup-viewer/build.sh <out-dir> [--published <list>] [extra-ref ...]`. It copies the viewer page, the mockups and a `mockups.json` manifest into `<out-dir>`, and writes `files.json`, the published path of each file to upload and its source. Each copy is stored under a hash of its content, `mockups/<hash>/<file>`, so a mockup that hasn't changed keeps its path. `--published` takes a file that lists the paths the viewer already has, one per line: `files.json` then holds only the copies the viewer doesn't have, `mockups.json`, and `null` for each published mockup that is gone. Without it, `files.json` holds every file, for the first publish. An extra ref, such as a commit, adds every mockup on it. Each copy gets `frame-shim.js` at the top of its head, which makes its design tab show in the viewer: it turns a frame loaded from a `blob:` URL of an HTML string, which the artifact leaves blank, into `srcdoc`, and keeps a `srcdoc` page's `#` links scrolling inside the frame.
- Republish with the Artifact tool: first list the viewer's published files (`action: "list"`, `scope: "files"`, `url` the viewer's link) into the `--published` list and build; then publish with `file_path` `<out-dir>/index.html`, `root` `<out-dir>`, `files` the map in `files.json`, and `url` the viewer's link. A `null` in that map removes a mockup that left the list.

## App README

The repo-root [README.md](../README.md) holds the site's **Current State**.
