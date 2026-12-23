# Detail pages (/details/…)

## Context

- Detail page: one page for each case a display box shows in the product section (`design/specs/product-section.md`), Projects (`design/specs/projects-section.md`) and Work (`design/specs/work-section.md`). Its text isn't written yet (#14): for now each page shows its hero, its head and more from its section.
- Slug: the last part of a detail page's address. It comes from the name of the case's box, or of the case itself on a product section card, never from the case's title.
- Not found page: the page the site shows at an address it doesn't have.
- The case's section: the section of the home page whose box shows the case.
- Way back: a link from a detail page back to the home page, named after the case's section.
- Page skeleton: what a detail page is built on, the header, the sheet, the fireworks, the themes and the seal (`design/specs/common/page-skeleton.md`).
- Box name: the name on the case's box's seal strip, without a project's stage.
- Size on the home page: how wide the case's drawing shows in its box on the home page. It changes with the window.
- Column: the one column the head and more from share.
- Page - parts, from top to bottom:
  - Hero: the same drawing the case's box shows on the home page, at a size of its own (PG-4). A drawing with a spec of its own plays here as that spec says (`design/specs/drawings/spec-bound-autonomy-drawing.md`, `design/specs/drawings/idea-library-drawing.md`).
  - Head: the box name, the case's title, its description and the byline.
  - Title and description: the ones the case's box shows (`design/specs/common/display-box.md`); the description is the line under the title.
  - Byline: who wrote the page, and when it was last updated.
  - More from: the other cases of the case's section, each leading to its own page.
  - Way back again, at the page's end. The first way back is in the header.

## Addresses

- **ADDR-1** Each case's detail page is at `/details/` followed by its slug: `/details/<slug>`.
- **ADDR-2** A slug holds only lower-case letters, digits and hyphens, and no two cases share one.
- **ADDR-3** An address under `/details/` that no case has shows the site's Not found page.
- **ADDR-4** A detail page's tab shows the case's title, then a dot and the author's full name.

## Header

- **HD-1** The header shows, from left to right: the brand, a thin upright line, the way back, and the seal. The way back is the page's own link (`design/specs/common/page-skeleton.md › HD-2-2`). The order is the same on desktop and on a phone, and the brand shows as `design/specs/common/page-skeleton.md › HD-2-1` says.

## Page

- **PG-1** The page shows, from top to bottom: the hero, the head, more from, then the way back.
- **PG-2** The head and more from sit in the column, their left and right edges shared. The hero isn't in the column (PG-4):
  - **PG-2-1** desktop: the column is on the sheet, in its middle, narrower than the sheet;
  - **PG-2-2** phone: the column is across the screen, with the same margin on its left and its right.
- **PG-3** The head shows, from top to bottom: the box name after a red dot, then the case's title, the largest text on the page. Under them come the description and the byline.
  - **PG-3-1** The byline shows a red avatar, the author's full name and **Updated** followed by the day the page was last updated. The day shows the month's short name, the day and the year.
- **PG-4** The hero is the drawing the case's box shows, framed, centred on the sheet. On desktop it is as wide as its size on the home page, but:
  - **PG-4-1** never narrower than the column: a drawing smaller than the column on the home page is as wide as the column;
  - **PG-4-2** never wider than one and a half columns, and never past the sheet's margins;
  - **PG-4-3** never taller than about seven tenths of the window on desktop, or six tenths of the screen on a phone. A drawing that reaches that height narrows to keep it, and stays centred;
  - **PG-4-4** on a phone, as wide as the column.

## Way back

- **BACK-1** The page shows the way back twice:
  - **BACK-1-1** in the header (HD-1), so it shows wherever the page is scrolled;
  - **BACK-1-2** under more from, at the page's end.
- **BACK-2** Both name the case's section, after an arrow, and both do the same thing (A1).

## More from

- **MORE-1** More from's heading names the case's section, so a product case's page, a project's and a work case's each show their own.
- **MORE-2** Under its heading, more from shows every other case of the case's section, in the order the section shows them. Each has its drawing, its box name, its title and its description:
  - **MORE-2-1** desktop: side by side in one row, each a third of the column's width. Their drawings sit in frames of one height, so their box names line up. With two cases, the last third stays empty;
  - **MORE-2-2** phone: one under the other, each a row with a small drawing on the left and its words beside it.
- **MORE-3** Each of them leads to its case's page.

## Fireworks

- **FW-1** On a phone, fireworks never go off on the hero, the head or more from (`design/specs/common/page-skeleton.md › FW-7-2`).

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Go back to the home page | click either way back (BACK-1) | the home page opens with the case's section's title just below the header (`design/specs/home.md › SEC-9-3`) |
| A2 | Read another case | click a case under more from | its page opens at its top (MORE-3) |
| A3 | Go to the home page | click the brand (`design/specs/common/page-skeleton.md › HD-2-1`) | the home page opens at its top |
