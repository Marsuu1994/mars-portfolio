# Design Docs

The site's design: what it looks like, why, and what is still open. The code lives in `src/`; the design source of truth lives here until a design is built, and the site's pages after.

## What lives where

| Path | Purpose |
| --- | --- |
| `design/design-language/` | Type and motifs; the two themes' variables in `design/design-language/themes.md`. What every design is judged by: `.claude/rules/common/principles.md`. Colour, widths, themes and motion: `.claude/rules/project/design.md`. The shape of drawings: `.claude/rules/project/drawings.md`. |
| `design/specs/` | One spec per page, or per section with content of its own, or per drawing that moves (in `drawings/`), in spec v2; a part several sections share has its spec in `common/`. How a spec is written: `.claude/rules/common/specs.md` and `.claude/rules/project/specs.md`. |
| `design/spike/` | Point-in-time proposals for open questions; lifecycle and shape in `.claude/rules/common/spikes.md`. Implemented spikes move to `design/spike/archived/`. |
| `design/mockup/` | Self-contained HTML mockups of designs **not yet built** (`.claude/rules/common/mockups.md`). |
