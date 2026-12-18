# Case pages (/workbench/…, /projects/…, /work/…)

## Context

- Case page: one page for each case in the product section ([product-section.md](./product-section.md)), the Projects section ([projects-section.md](./projects-section.md)) and the Work section ([work-section.md](./work-section.md)), an article about the case, as a tech blog sets one: a column of text in the middle of the page, with drawings and pictures in it. Its address is the section's part followed by the case's name:
  - product section: `/workbench/agentic-workflow`, `/workbench/spec-bound-autonomy`, `/workbench/mcp-planner` and `/workbench/future-directions`;
  - Projects: `/projects/portfolio`, `/projects/diary-to-paint`, `/projects/idea-library` and `/projects/lets-cook`;
  - Work: `/work/jarvis`, `/work/email-v2-migration` and `/work/chase-commerce-center`.
- The case's section: the section of the home page whose card or box shows the case.
- Header: a bar at the top of the page with the brand, the way back to the case's section, and the seal.
- Sheet, fireworks, themes and the seal: as on the home page ([home.md](./home.md)).
- Article - parts, from top to bottom:
  - Head: the name of the case's card or box, the article's title, the lede and the byline.
  - Hero: the case's drawing, the one its card or box shows, with a caption under it.
  - Body: the article's text, made of paragraphs, headings, figures, pictures, quotes, lists and code.
- Box name: a project's or a work case's name, as its box's seal strip shows it, without a project's stage.
- Lede: the line under the title.
- Byline: who wrote the article, and how long its body takes to read.
- Figure: a drawing in the body, with a caption under it. Picture: a screenshot, a photo or a painting in the body, with a caption under it.
- Code: lines of code or of a file, under a note that says what they are.
- More cases: at the end of the page, the other cases of the case's section, each leading to its own page.

## Header

- **HD-1** The header stays at the top while you scroll.
- **HD-2** The header shows, from left to right:
  - **HD-2-1** the brand, which leads to the home page: on desktop a red dot and **Mars**, on a phone only the red dot;
  - **HD-2-2** the way back, which leads to the case's section on the home page: **← Mars Workbench** on a product case's page, **← Projects** on a project's and **← Work** on a work case's;
  - **HD-2-3** the seal: pressing it switches the whole page to the other theme, the fireworks included, as on the home page (home.md TH-1, TH-2).

## Article

- **ART-1** The page shows, from top to bottom: the head, the hero, the body, then more cases.
- **ART-2** Where the article sits:
  - **ART-2-1** desktop: on the sheet, in one column in its middle, narrower than the sheet;
  - **ART-2-2** phone: across the screen, with the same margin on its left and its right.
- **ART-3** The head shows, from top to bottom: the case's card name or box name after a red dot, such as **Engineering**, **Diary to Paint** or **App - Jarvis**; the article's title, the largest text on the page; the lede; and the byline, with a red avatar, **Mars Chu** and how many whole minutes the body takes to read, **N min read**.
- **ART-7** Where the title and the lede come from:
  - **ART-7-1** a product case and a project: the title and the description its card or box shows;
  - **ART-7-2** a work case: a title and a lede of the article's own, which its box doesn't show.
- **ART-4** The hero is the drawing the case's card or box shows, as wide as the text, framed, with its caption centred under it.
- **ART-5** The body's paragraphs are set in a serif, larger than the home page's text. The other blocks each look their own way:
  - **ART-5-1** a heading: in bold sans, larger than the text;
  - **ART-5-2** a quote: larger, in italic, behind a red rule on its left;
  - **ART-5-3** a figure or a picture: as wide as the text, framed, with its caption centred under it;
  - **ART-5-4** code: in mono on a faint tint, under its note; a word of code in a paragraph is in mono on the same tint, and a word in bold is in bold.
- **ART-6** Every case in the product section, the Projects section and the Work section has its page, with an article of its own.

## More cases

- **MORE-3** More cases' heading names the case's section: **More from Mars Workbench** on a product case's page, **More projects** on a project's and **More from my work** on a work case's.
- **MORE-1** Under its heading, more cases shows every other case of the case's section, in the order the section shows them, each with its drawing, its card name or box name, its title and its lede (ART-7):
  - **MORE-1-1** desktop: side by side in one row, each a third of the column's width; with two cases, the last third stays empty;
  - **MORE-1-2** phone: one under the other.
- **MORE-2** Each of them leads to its case's page.

## Fireworks

- **FW-1** Fireworks go off in the background, as on the home page (home.md FW-1 and FW-3 to FW-6). Where they go off:
  - **FW-1-1** desktop: only in the margins on either side of the sheet;
  - **FW-1-2** phone: anywhere, the head included, but never on the hero, the body, more cases or the header.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Go back to the case's section | click the way back in the header: **← Mars Workbench**, **← Projects** or **← Work** | the home page opens, with that section's title just below the header (home.md SEC-9-3) |
| A2 | Read another case | click a case under more cases | its page opens at its top (MORE-2) |
| A3 | Go to the home page | click the brand | the home page opens at its top (HD-2-1) |

## Journeys

- **J1 Reading the cases - desktop**:
  - **J1-1** open the home page, scroll to Mars Workbench and click View more on the Engineering card (product-section.md A8): the Spec-Bound Autonomy page opens at its top, with its head and its hero
  - **J1-2** scroll to the end: **More from Mars Workbench** shows the other three cases (MORE-1)
  - **J1-3** click **Where should the app go?** (A2): its page opens at its top
  - **J1-4** click **← Mars Workbench** (A1): the home page opens, with Mars Workbench's title just below the header
- **J2 Reading the cases - mobile**: J1 on a phone, with the same steps.
- **J3 Reading the projects and the work - desktop**:
  - **J3-1** open the home page, scroll to Projects and click View more on the Diary to Paint box (projects-section.md A1): the Diary to Paint page opens at its top, with its head and its hero
  - **J3-2** scroll to the end: **More projects** shows the other three projects (MORE-1, MORE-3)
  - **J3-3** click **← Projects** (A1): the home page opens, with Projects' title just below the header
  - **J3-4** scroll to Work and click View more on the Systems box (work-section.md A1): the Email V2 page opens at its top
  - **J3-5** scroll to the end: **More from my work** shows the other two cases (MORE-1, MORE-3); click the Platform case (A2): its page opens at its top
  - **J3-6** click **← Work** (A1): the home page opens, with Work's title just below the header
- **J4 Reading the projects and the work - mobile**: J3 on a phone, with the same steps.
