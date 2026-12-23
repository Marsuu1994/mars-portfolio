# Detail pages (/details/…)

## Context

- Detail page: one page for each case a display box shows in the product section (`design/specs/product-section.md`), Projects (`design/specs/projects-section.md`) and Work (`design/specs/work-section.md`), eleven in all. Its text isn't written yet (#14): for now each page shows its head, its hero and more from its section.
- Slug: the last part of a detail page's address. It comes from the name of the case's box, or of the case itself on a product section card, never from the case's title. The eleven are:
  - product section: `agentic-workflow`, `spec-bound-autonomy`, `mcp-planner` and `future-directions`;
  - Projects: `mars-portfolio`, `diary-to-paint`, `ideas-library` and `lets-cook`;
  - Work: `risk-dashboard`, `email-v2` and `commerce-center`.
- Not found page: the page the site shows at an address it doesn't have. It reads **This page could not be found.**
- The case's section: the section of the home page whose box shows the case.
- Way back: a link from a detail page back to the home page, named after the case's section.
- Spot you left: how far down the home page was scrolled when you clicked View more there.
- Page skeleton: the header, the sheet, the fireworks, the themes and the seal, which every page shares (`design/specs/common/page-skeleton.md`).
- Box name: the name on the case's box's seal strip, without a project's stage, such as **Engineering**, **Diary to Paint** or **App - Risk Dashboard**.
- Page - parts, from top to bottom:
  - Way back, above the head.
  - Head: the box name, the case's title, its description and the byline.
  - Title and description: the ones the case's box shows (`design/specs/common/display-box.md`); the description is the line under the title.
  - Byline: who wrote the page, and when it was last updated.
  - Hero: the case's drawing, the one its box shows. The Spec-Bound Autonomy and Ideas Library drawings move, here and in more from, as their own specs say (`design/specs/drawings/spec-bound-autonomy-drawing.md`, `design/specs/drawings/idea-library-drawing.md`).
  - More from: the other cases of the case's section, each leading to its own page.
  - Way back again, at the page's end.

## Addresses

- **ADDR-1** Each case's detail page is at `/details/` followed by its slug: `/details/<slug>`.
- **ADDR-2** A slug holds only lower-case letters, digits and hyphens, and no two cases share one.
- **ADDR-3** An address under `/details/` that no case has shows the site's Not found page.
- **ADDR-4** A detail page's tab shows the case's title followed by **· Mars Chu**.

## Header

- **HD-1** The header shows only the brand and the seal, with no links of its own between them (`design/specs/common/page-skeleton.md › HD-2`).

## Page

- **PG-1** The page shows, from top to bottom: the way back, the head, the hero, more from, then the way back again.
- **PG-2** Where the head, the hero and more from sit: in one column of the same width, its left and right edges shared by all three:
  - **PG-2-1** desktop: on the sheet, in its middle, narrower than the sheet;
  - **PG-2-2** phone: across the screen, with the same margin on its left and its right.
- **PG-3** The head shows, from top to bottom: the box name after a red dot, then the case's title, the largest text on the page. Under them come the description and the byline.
  - **PG-3-1** The byline shows a red avatar, **Mars Chu** and **Updated** followed by the day the page was last updated: the month's short name, the day and the year.
- **PG-4** The hero is the drawing the case's box shows, framed, as wide as the column unless that makes it too tall:
  - **PG-4-1** desktop: never taller than about seven tenths of the window;
  - **PG-4-2** phone: never taller than about six tenths of the screen.

## Way back

- **BACK-1** The page shows the way back twice:
  - **BACK-1-1** just below the header, above the head's box name, moving with the page as it scrolls;
  - **BACK-1-2** under more from, at the page's end.
- **BACK-2** Both name the case's section, after an arrow, and both do the same thing (A2).

## More from

- **MORE-1** More from's heading names the case's section, so a product case's page, a project's and a work case's each show their own.
- **MORE-2** Under its heading, more from shows every other case of the case's section, in the order the section shows them. Each has its drawing, its box name, its title and its description:
  - **MORE-2-1** desktop: side by side in one row, each a third of the column's width. Their drawings sit in frames of one height, so their box names line up. With two cases, the last third stays empty;
  - **MORE-2-2** phone: one under the other, each a row with a small drawing on the left and its words beside it.
- **MORE-3** Each of them leads to its case's page.

## Fireworks

- **FW-1** On a phone, fireworks never go off on the head, the hero or more from (`design/specs/common/page-skeleton.md › FW-7-2`).

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Open a case's page | click View more on its box on the home page | its detail page opens at its top (`design/specs/common/display-box.md › BOX-8-1`, ADDR-1) |
| A2 | Go back to the home page | click either way back (BACK-1) | the home page opens at the spot you left, at once, with no scrolling. With no spot left, as when the page was opened from a link in a new tab, the case's section's title sits just below the header (`design/specs/home.md › SEC-9-3`) |
| A3 | Read another case | click a case under more from | its page opens at its top (MORE-3) |
| A4 | Go to the home page | click the brand (`design/specs/common/page-skeleton.md › HD-2-1`) | the home page opens at its top |

## Rules

- **R1** Going from case to case under more from keeps the spot you left: either way back still leads to it.
- **R2** The spot you left is kept only in the tab you left it in: a detail page opened in another tab has none.
- **R3** The spot you left is forgotten whenever the home page opens again in that tab, whether a way back opened it or not.

## Journeys

- **J1 Reading the cases - desktop**:
  - **J1-1** open the home page, scroll to Mars Workbench and click View more on the second card (A1). Its case's detail page opens at its top, with its head and its hero
  - **J1-2** scroll to the end: More from shows the other three cases, under its heading for Mars Workbench (MORE-1, MORE-2)
  - **J1-3** click the last case in More from (A3): its page opens at its top
  - **J1-4** click the way back above the head (A2): the home page opens at the spot left in J1-1, though J1-3 went to another case (R1)
  - **J1-5** scroll to Projects and click View more on the second project's box (A1): its detail page opens; More from shows the other three projects, under its heading for Projects
  - **J1-6** click the way back at the page's end (A2): the home page opens at the spot left in J1-5. Scroll to Work and click View more on the second box (A1): its case's detail page opens; More from shows the other two cases, under its heading for Work
  - **J1-7** click the brand (A4): the home page opens at its top
  - **J1-8** open a Work case's detail page from its address and click the way back (A2): the home page opens with Work's title just below the header
- **J2 Reading the cases - mobile**: J1 on a phone, with the same steps.
- **J3 Keeping the theme - desktop**, with the system set to light:
  - **J3-1** on the home page, click the seal (`design/specs/common/page-skeleton.md › A1`): the page is in `ink`
  - **J3-2** scroll to Work and click View more on the second box (A1): its case's detail page opens in `ink` from the moment it appears (`design/specs/common/page-skeleton.md › ST-4-1`)
  - **J3-3** click the way back above the head (A2): the home page opens in `ink`
  - **J3-4** reload: the page is in `paper` again (`design/specs/common/page-skeleton.md › ST-4-2`)
- **J4 Keeping the theme - mobile**: J3 on a phone, with the same steps.
