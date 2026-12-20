# Detail pages (/details/…)

## Context

- Detail page: one page for each case a display box shows in the product section ([product-section.md](./product-section.md)), Projects ([projects-section.md](./projects-section.md)) and Work ([work-section.md](./work-section.md)), eleven in all. Its text isn't written yet (#14): for now each page shows its head, its hero and more from its section.
- Slug: the last part of a detail page's address. It comes from the name of the case's box, or of the case itself on a product section card, never from the case's title. The eleven are:
  - product section: `agentic-workflow`, `spec-bound-autonomy`, `mcp-planner` and `future-directions`;
  - Projects: `mars-portfolio`, `diary-to-paint`, `ideas-library` and `lets-cook`;
  - Work: `risk-dashboard`, `email-v2` and `commerce-center`.
- Not found page: the page the site shows at an address it doesn't have. It reads **This page could not be found.**
- The case's section: the section of the home page whose box shows the case.
- Header: a bar at the top of the page with the brand and the seal.
- Way back: a link from a detail page back to the home page, named after the case's section.
- Spot you left: how far down the home page was scrolled when you clicked View more there.
- Sheet, fireworks, themes and the seal: as on the home page ([home.md](./home.md)).
- Box name: the name on the case's box's seal strip, without a project's stage, such as **Engineering**, **Diary to Paint** or **App - Risk Dashboard**.
- Page - parts, from top to bottom:
  - Way back, above the head.
  - Head: the box name, the case's title, its description and the byline.
  - Title and description: the ones the case's box shows ([display-box.md](./common/display-box.md)); the description is the line under the title.
  - Byline: who wrote the page, and when it was last updated.
  - Hero: the case's drawing, the one its box shows. The Spec-Bound Autonomy and Ideas Library drawings move, here and in more from, as their own specs say ([drawings/spec-bound-autonomy-drawing.md](./drawings/spec-bound-autonomy-drawing.md), [drawings/idea-library-drawing.md](./drawings/idea-library-drawing.md)).
  - More from: the other cases of the case's section, each leading to its own page.
  - Way back again, at the page's end.

## Addresses

- **ADDR-1** Each case's detail page is at `/details/` followed by its slug, such as `/details/risk-dashboard`.
- **ADDR-2** A slug holds only lower-case letters, digits and hyphens, and no two cases share one.
- **ADDR-3** An address under `/details/` that no case has shows the site's Not found page.
- **ADDR-4** A detail page's tab shows the case's title followed by **· Mars Chu**.

## Header

- **HD-1** The header stays at the top while you scroll.
- **HD-2** The header shows, from left to right, as on the home page:
  - **HD-2-1** the brand, which leads to the home page: on desktop a red dot and **Mars**, on a phone only the red dot;
  - **HD-2-3** the seal: pressing it switches the whole page to the other theme, the fireworks included, as on the home page (home.md TH-1, TH-2).

## Page

- **PG-1** The page shows, from top to bottom: the way back, the head, the hero, more from, then the way back again.
- **PG-2** Where the head, the hero and more from sit: in one column of the same width, its left and right edges shared by all three:
  - **PG-2-1** desktop: on the sheet, in its middle, narrower than the sheet;
  - **PG-2-2** phone: across the screen, with the same margin on its left and its right.
- **PG-3** The head shows, from top to bottom: the box name after a red dot, then the case's title, the largest text on the page. Under them come the description and the byline. The byline shows a red avatar, **Mars Chu** and the day the page was last updated, such as **Updated Dec 20, 2026**.
- **PG-4** The hero is the drawing the case's box shows, framed, as wide as the column unless that makes it too tall:
  - **PG-4-1** desktop: never taller than about seven tenths of the window;
  - **PG-4-2** phone: never taller than about six tenths of the screen.

## Way back

- **BACK-1** The page shows the way back twice:
  - **BACK-1-1** just below the header, above the head's box name, moving with the page as it scrolls;
  - **BACK-1-2** under more from, at the page's end.
- **BACK-2** Both name the case's section, after an arrow, and both do the same thing (A2).

## More from

- **MORE-1** More from's heading names the case's section. It reads **More from Mars Workbench** on a product case's page, **More projects** on a project's and **More from my work** on a work case's.
- **MORE-2** Under its heading, more from shows every other case of the case's section, in the order the section shows them. Each has its drawing, its box name, its title and its description:
  - **MORE-2-1** desktop: side by side in one row, each a third of the column's width. Their drawings sit in frames of one height, so their box names line up. With two cases, the last third stays empty;
  - **MORE-2-2** phone: one under the other, each a row with a small drawing on the left and its words beside it.
- **MORE-3** Each of them leads to its case's page.

## Fireworks

- **FW-1** Fireworks go off in the background, as on the home page (home.md FW-1, FW-3, FW-5, FW-6, MO-9 and MO-10). Where they go off:
  - **FW-1-1** desktop: only in the margins on either side of the sheet;
  - **FW-1-2** phone: never on the head, the hero, more from or the header, neither where a firework bursts nor along the trail it rises on.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Open a case's page | click View more on its box on the home page | its detail page opens at its top (display-box.md BOX-8-1, ADDR-1) |
| A2 | Go back to the home page | click either way back (BACK-1) | the home page opens at the spot you left, at once, with no scrolling. With no spot left, as when the page was opened from a link in a new tab, the case's section's title sits just below the header (home.md SEC-9-3) |
| A3 | Read another case | click a case under more from | its page opens at its top (MORE-3) |
| A4 | Go to the home page | click the brand | the home page opens at its top (HD-2-1) |

## Rules

- **R1** Going from case to case under more from keeps the spot you left: either way back still leads to it.
- **R2** The spot you left is kept only in the tab you left it in: a detail page opened in another tab has none.
- **R3** The spot you left is forgotten whenever the home page opens again in that tab, whether a way back opened it or not.

## Journeys

- **J1 Reading the cases - desktop**:
  - **J1-1** open the home page, scroll to Mars Workbench and click View more on the Engineering card (A1): `/details/spec-bound-autonomy` opens at its top, with its head and its hero
  - **J1-2** scroll to the end: **More from Mars Workbench** shows the other three cases (MORE-2)
  - **J1-3** click **Where should the app go?** (A3): its page opens at its top
  - **J1-4** click the way back above the head (A2): the home page opens at the spot left in J1-1, though J1-3 went to another case (R1)
  - **J1-5** scroll to Projects and click View more on the Diary to Paint box (A1): `/details/diary-to-paint` opens; **More projects** shows the other three projects
  - **J1-6** click the way back at the page's end (A2): the home page opens at the spot left in J1-5. Scroll to Work and click View more on the Systems box (A1): `/details/email-v2` opens; **More from my work** shows the other two cases
  - **J1-7** click the brand (A4): the home page opens at its top
  - **J1-8** open `/details/risk-dashboard` from its address and click the way back (A2): the home page opens with Work's title just below the header
- **J2 Reading the cases - mobile**: J1 on a phone, with the same steps.
