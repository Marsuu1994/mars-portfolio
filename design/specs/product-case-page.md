# Product case page (/v1/workbench/…)

## Context

- Case page: one page for each case in the product section ([product-section.md](./product-section.md)), an article about the case, as a tech blog sets one: a column of text in the middle of the page, with drawings and pictures in it. Its address is the home page's followed by `/workbench/` and the case's name: `/v1/workbench/agentic-workflow`, `/v1/workbench/spec-bound-autonomy`, `/v1/workbench/mcp-planner` and `/v1/workbench/future-directions`.
- Header: a bar at the top of the page with the brand, the way back to Mars Workbench, and the seal.
- Sheet, fireworks, themes and the seal: as on the home page ([home.md](./home.md)).
- Article - parts, from top to bottom:
  - Head: the case's card name, its title, the lede and the byline.
  - Hero: the case's drawing, the one its card shows, with a caption under it.
  - Body: the article's text, made of paragraphs, headings, figures, pictures, quotes, lists and code.
- Lede: the line under the title, the case's description as its card shows it.
- Byline: who wrote the article, and how long its body takes to read.
- Figure: a drawing in the body, with a caption under it. Picture: a screenshot in the body, with a caption under it.
- Code: lines of code or of a file, under a note that says what they are.
- More cases: at the end of the page, the other three cases, each leading to its own page.

## Header

- **HD-1** The header stays at the top while you scroll.
- **HD-2** The header shows, from left to right:
  - **HD-2-1** the brand, which leads to the home page: on desktop a red dot and **Mars**, on a phone only the red dot;
  - **HD-2-2** **← Mars Workbench**, which leads to the product section on the home page;
  - **HD-2-3** the seal: pressing it switches the whole page to the other theme, the fireworks included, as on the home page (home.md TH-1, TH-2).

## Article

- **ART-1** The page shows, from top to bottom: the head, the hero, the body, then more cases.
- **ART-2** Where the article sits:
  - **ART-2-1** desktop: on the sheet, in one column in its middle, narrower than the sheet;
  - **ART-2-2** phone: across the screen, with the same margin on its left and its right.
- **ART-3** The head shows, from top to bottom: the case's card name after a red dot, such as **Engineering**; the case's title, the largest text on the page; the lede; and the byline, with a red avatar, **Mars Chu** and how many whole minutes the body takes to read, **N min read**.
- **ART-4** The hero is the drawing the case's card shows, as wide as the text, framed, with its caption centred under it.
- **ART-5** The body's paragraphs are set in a serif, larger than the home page's text. The other blocks each look their own way:
  - **ART-5-1** a heading: in bold sans, larger than the text;
  - **ART-5-2** a quote: larger, in italic, behind a red rule on its left;
  - **ART-5-3** a figure or a picture: as wide as the text, framed, with its caption centred under it;
  - **ART-5-4** code: in mono on a faint tint, under its note; a word of code in a paragraph is in mono on the same tint, and a word in bold is in bold.
- **ART-6** Every case in the product section has its page, with an article of its own.

## More cases

- **MORE-1** Under the article, **More from Mars Workbench** shows the other three cases, in the order the product section shows them, each with its drawing, its card's name, its title and its description:
  - **MORE-1-1** desktop: three in a row;
  - **MORE-1-2** phone: one under the other.
- **MORE-2** Each of the three leads to its case's page.

## Fireworks

- **FW-1** Fireworks go off in the background, as on the home page (home.md FW-1 and FW-3 to FW-6). Where they go off:
  - **FW-1-1** desktop: only in the margins on either side of the sheet;
  - **FW-1-2** phone: anywhere, the head included, but never on the hero, the body, more cases or the header.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Go back to Mars Workbench | click **← Mars Workbench** in the header | the home page opens, with the product section's title just below the header (home.md SEC-9-3) |
| A2 | Read another case | click a case under **More from Mars Workbench** | its page opens at its top (MORE-2) |
| A3 | Go to the home page | click the brand | the home page opens at its top (HD-2-1) |

## Journeys

- **J1 Reading the cases - desktop**:
  - **J1-1** open the home page, scroll to Mars Workbench and click View more on the Engineering card (product-section.md A8): the Spec-Bound Autonomy page opens at its top, with its head and its hero
  - **J1-2** scroll to the end: **More from Mars Workbench** shows the other three cases (MORE-1)
  - **J1-3** click **Where should the app go?** (A2): its page opens at its top
  - **J1-4** click **← Mars Workbench** (A1): the home page opens, with Mars Workbench's title just below the header
- **J2 Reading the cases - mobile**: J1 on a phone, with the same steps.
