# Detail pages (/details/…)

## Context

- Detail page: one page for each case a display box shows in the product section (`design/specs/product-section.md`), Projects (`design/specs/projects-section.md`) and Work (`design/specs/work-section.md`). The articles are written one page at a time (`mars-portfolio-archive#14`): PG-6 says what a page shows until its article is written.
- Slug: the last part of a detail page's address. It comes from the name of the case's box, or of the case itself on a product section card, never from the case's title.
- Not found page: the page the site shows at an address it doesn't have.
- The case's section: the section of the home page whose box shows the case.
- Way back: a link from a detail page back to the home page, named after the case's section.
- Spot you left: how far down the home page you were when you left it from View more (`design/specs/home.md › R4`).
- Page skeleton: what a detail page is built on, the header, the sheet, the fireworks, the themes and the seal (`design/specs/common/page-skeleton.md`).
- Box name: the name on the case's box's seal strip, without a project's stage.
- Size on the home page: how wide the case's drawing shows in its box on the home page. It changes with the window.
- Column: the one column the head, the article or the building site, and more from share.
- Page - parts, from top to bottom:
  - Hero: the same drawing the case's box shows on the home page, at a size of its own (PG-4). A drawing with a spec of its own plays here as that spec says (`design/specs/drawings/spec-bound-autonomy-drawing.md`, `design/specs/drawings/idea-library-drawing.md`).
  - Head: the box name, the case's title, its description and the info line.
  - Title and description: the ones the case's box shows (`design/specs/common/display-box.md`); the description is the line under the title.
  - Info line: how long the page's article takes to read, and when the page was last updated.
  - Article: the case told in full, in blocks. A block is a paragraph, a heading, a quote, a list, a block of code, a table, a figure or a video.
  - Building site: a small moving scene of builders at work, in the article's place until the article is written (`design/specs/common/building-site.md`).
  - Figure: a drawing or a picture in the article. A picture is a screenshot or a photo. A drawing with a spec of its own plays as that spec says (`design/specs/drawings/lake-sunset-drawing.md`).
  - Video: a video from YouTube in the article. Its cover is the picture that stands for it until it plays.
  - Role: one of the role words About shows (`design/specs/about-section.md › ROLE-1`), named in the article.
  - References: the sources an article cites.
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

- **PG-1** The page shows, from top to bottom: the hero, the head, the article or the building site (PG-6), more from, then the way back.
- **PG-6** Until a page's article is written, the building site shows in the article's place. A page whose article is written shows no building site.
- **PG-2** The head, the article or the building site, and more from sit in the column, their left and right edges shared. The hero isn't in the column (PG-4):
  - **PG-2-1** desktop: the column is on the sheet, in its middle, narrower than the sheet;
  - **PG-2-2** phone: the column is across the screen, with the same margin on its left and its right.
- **PG-3** The head shows, from top to bottom: the box name after a red dot, then the case's title, the largest text on the page. Under them come the description and the info line.
  - **PG-3-1** The info line, between two thin lines, shows **Updated** followed by the day the page was last updated: the month's short name, the day and the year. It shows no avatar and no author's name.
  - **PG-3-2** Once the page's article is written, the info line opens with how long it takes to read, as in **5 min read**, then a dot, then what PG-3-1 says. The time is in whole minutes, at least one, and leaves out the blocks of code and the references.
- **PG-4** The hero is the drawing the case's box shows, framed, centred on the sheet. On desktop it is as wide as its size on the home page, but:
  - **PG-4-1** never narrower than the column: a drawing smaller than the column on the home page is as wide as the column;
  - **PG-4-2** never wider than one and a half columns, and never past the sheet's margins;
  - **PG-4-3** never taller than about seven tenths of the window on desktop, or six tenths of the screen on a phone. A drawing that reaches that height narrows to keep it, and stays centred;
  - **PG-4-4** on a phone, as wide as the column.
- **PG-5** A detail page opens at its top:
  - **PG-5-1** from View more on its box on the home page (`design/specs/common/display-box.md › A1`);
  - **PG-5-2** from more from on another detail page (A2);
  - **PG-5-3** from a link in another detail page's article (A6).

## Article

- **ART-1** The article shows its blocks one under the other, in the order they are written.

### Text

- **TEXT-1** Words in the article can be bold, italic, code or a link.
- **TEXT-2** Words of code are in a typewriter face, every letter as wide as the next.
- **TEXT-3** A link is underlined (A6).
- **TEXT-4** A role in the article is in the same lettering and colour as in About, in the line of its sentence:
  - **TEXT-4-1** a role that moves in About moves here in the same way (`design/specs/about-section.md › MO-1`, `design/specs/about-section.md › MO-4`);
  - **TEXT-4-2** it stands still while it is scrolled out of the window, or while the reader is in another window or app, and goes on from there, as in About (`design/specs/about-section.md › MO-7`).

### Lists

- **LIST-1** A list's items sit one under the other, each after a mark:
  - **LIST-1-1** in a list of steps, its number, counting from 1;
  - **LIST-1-2** in any other list, a dot.

### Code

- **CODE-1** A block of code is framed and as wide as the column, on desktop and on a phone.
- **CODE-2** Its lines are in the typewriter face of words of code (TEXT-2).
- **CODE-3** A line of code never wraps: the part of a line too long for the frame is hidden past its edge until the reader scrolls to it (A7).

### Tables

- **TBL-1** A table is as wide as the column, on desktop and on a phone.
- **TBL-2** Its own columns sit side by side, on desktop and on a phone.
- **TBL-3** A table's first row names its columns, in bolder letters than the text in the rows under it.
- **TBL-4** Text too long for its place in a row goes on to the next line, so the table never scrolls sideways.

### Figures

- **FIG-1** A figure is framed and as wide as the column, on desktop and on a phone.
- **FIG-2** A picture has its caption centred under it.
- **FIG-3** A drawing shows a caption only when it has one of its own. The caption is centred under it, as a picture's is (FIG-2).
- **FIG-4** A drawing is still, unless its own spec says it moves.
- **FIG-5** Clicking a drawing does nothing.

### Videos

- **VID-1** A video is framed and as wide as the column, on desktop and on a phone, with its caption centred under it.
- **VID-2** Until the reader plays it (A8), a video shows its cover, with a **Play** button in the middle. It never starts by itself.

### References

- **REF-1** An article that cites sources ends with its references, under a heading of their own.
- **REF-2** An article that cites none has no such heading.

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

- **FW-1** On a phone, fireworks never go off on the hero, the head, the article, the building site or more from (`design/specs/common/page-skeleton.md › FW-7-2`).

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Go back to the home page | click either way back (BACK-1) | the home page opens at the spot you left, at once, with no scrolling. With no spot left, as when the page was opened from a link in a new tab, the case's section's title sits just below the header (`design/specs/home.md › SEC-9-3`) |
| A2 | Read another case | click a case under more from | its page opens (MORE-3), at its top (PG-5-2) |
| A3 | Go to the home page | click the brand (`design/specs/common/page-skeleton.md › HD-2-1`) | the home page opens at its top |
| A5 | Go back with the browser | press the browser's Back, or swipe back on a phone, on a page View more opened | the home page shows again where it was |
| A6 | Follow a link in the article | click the link (TEXT-3) | another case's page opens in the same tab, at its top (PG-5-3). A source on another site opens in a new tab, and the page stays open in its own |
| A7 | Read a long line of code | scroll a block of code sideways (CODE-3) | the code moves inside its frame, and the page stays where it is |
| A8 | Play a video | click its Play button (VID-2) | the cover and the button go, and the video plays in their place, with YouTube's own controls |

## Rules

- **R1** Going from case to case, under more from or by a link in an article, keeps the spot you left: either way back still leads to it.
- **R2** The spot you left is kept only in the tab you left it in: a detail page opened in another tab has none.

## Journeys

- **J1 Reading the cases - desktop**:
  - **J1-1** open the home page, scroll to the product section and click View more on the first card (`design/specs/product-section.md › A8`). Its case's detail page opens at its top (PG-5-1), with the hero, the head and the article below it
  - **J1-2** read down the article and click its link to another case (A6): that case's page opens at its top (PG-5-3). Scroll to its end: more from shows the section's other three cases, under its heading for the product section (MORE-1, MORE-2)
  - **J1-3** click the last case under more from (A2): its page opens at its top (PG-5-2)
  - **J1-4** click the way back in the header (A1): the home page opens at the spot left in J1-1, though J1-2 and J1-3 went to other cases (R1)
  - **J1-5** scroll to Projects and click View more on the second project's box (`design/specs/projects-section.md › A1`): its detail page opens, with the building site in the article's place (PG-6). More from shows the other three projects under its heading for Projects
  - **J1-6** click the way back at the page's end (A1): the home page opens at the spot left in J1-5. Scroll to Work and click View more on the second box (`design/specs/work-section.md › A1`): its case's detail page opens, and more from shows Work's other two cases under its heading for Work
  - **J1-7** click the brand (A3): the home page opens at its top
  - **J1-8** open a Work case's detail page from its address and click the way back (A1): the home page opens with Work's title just below the header
- **J2 Reading the cases - mobile**: J1 on a phone, with the same steps.
- **J3 Keeping the theme - desktop**, with the system set to light:
  - **J3-1** on the home page, click the seal (`design/specs/common/page-skeleton.md › A1`): the page is in `ink`
  - **J3-2** scroll to Work and click View more on the second box (`design/specs/work-section.md › A1`): its case's detail page opens in `ink` from the moment it appears (`design/specs/common/page-skeleton.md › ST-4-1`)
  - **J3-3** click the way back in the header (A1): the home page opens in `ink`
  - **J3-4** reload: the page is in `paper` again (`design/specs/common/page-skeleton.md › ST-4-2`)
- **J4 Keeping the theme - mobile**: J3 on a phone, with the same steps.
- **J5 Playing a video in an article - desktop**:
  - **J5-1** open the page of a case whose article has a video, and scroll to the video: it shows its cover and its Play button (VID-2)
  - **J5-2** click the Play button (A8): the video plays in the cover's place
- **J6 Playing a video in an article - mobile**: J5 on a phone, with the same steps.
