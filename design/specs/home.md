# Home (/)

## Context

- Page skeleton: what the home page is built on, the header, the sheet, the fireworks, the themes and the seal (`design/specs/common/page-skeleton.md`). On the home page, the header also holds the five section links.
- Rail: on desktop, a line down the right side, with one dot for each section.
- Body - sections:
  - About (`mars-portfolio-archive#9`): the first section, with the name, the punchline and the role words. What it shows is in its own spec, `design/specs/about-section.md`.
  - Mars Workbench (`mars-portfolio-archive#10`): the product section. What it shows is in its own spec, `design/specs/product-section.md`.
  - Projects (`mars-portfolio-archive#11`): the third section, with four projects. What it shows is in its own spec, `design/specs/projects-section.md`.
  - Work (`mars-portfolio-archive#12`): the fourth section, with three cases from Mars's work. What it shows is in its own spec, `design/specs/work-section.md`.
  - Contact (`mars-portfolio-archive#13`): the last section. What it shows is in its own spec, `design/specs/contact-section.md`.
- Current section: the section you're reading (R1).
- Address: the page is at `/`, the site's home.
- Spot you left: how far down the page you were when you clicked View more on a box. A detail page's way back uses it (`design/specs/details-page.md › A1`).

## Header

- **HD-5** Between the brand and the seal, the header shows five links: **About**, **Product**, **Projects**, **Work**, **Contact** (`design/specs/common/page-skeleton.md › HD-2-2`).
- **HD-3** The current section's link has darker text and a red underline. Only that link has the underline.
- **HD-4** Pointing at a link:
  - **HD-4-1** desktop: its text darkens;
  - **HD-4-2** phone: nothing changes.

## Rail

- **RL-1** Where the rail is:
  - **RL-1-1** desktop: on the right, in the middle of the window, staying there while you scroll. It has one dot for each section, top to bottom in the sections' order;
  - **RL-1-2** phone: there is no rail, so a phone shows none of RL-2 to RL-6.
- **RL-2** A red fill grows down the rail as you scroll. It's empty at the top of the page and full at the bottom.
- **RL-3** Each dot marks where its section starts on the page. When a section's start is at the top of the window, the fill reaches that section's dot.
- **RL-4** A dot looks one of three ways:
  - **RL-4-1** before the current section: filled red;
  - **RL-4-2** the current section: filled red and bigger;
  - **RL-4-3** after the current section: hollow.
- **RL-5** Pointing at a dot shows its number and title, **01 About**, **02 Mars Workbench**, **03 Projects**, **04 Work**, **05 Contact**.
- **RL-6** When a section changes size, the dots move to match (RL-3).

## Body - sections

- **SEC-11** Five sections, in this order:
  - **SEC-11-1** **About**: its content, which `design/specs/about-section.md` describes (`design/specs/about-section.md › LAY-1`);
  - **SEC-11-2** **Mars Workbench**: its title and its content, which `design/specs/product-section.md` describes;
  - **SEC-11-3** **Projects**: its title and its content, which `design/specs/projects-section.md` describes;
  - **SEC-11-4** **Work**: its title and its content, which `design/specs/work-section.md` describes;
  - **SEC-11-5** **Contact**: its title and its content, which `design/specs/contact-section.md` describes.
- **SEC-12** Each section is as tall as its content, except About, whose height `design/specs/about-section.md › LAY-2` gives, and Contact, whose height `design/specs/contact-section.md › CT-3` gives.
- **SEC-3** Where the sections sit:
  - **SEC-3-1** desktop: on the sheet;
  - **SEC-3-2** phone: across the full width, on one paper.
- **SEC-6** Where a section's content sits in it:
  - **SEC-6-1** desktop: across the sheet, with the same margin on its left and its right;
  - **SEC-6-2** phone: across the screen, with the same margin on its left and its right.
- **SEC-9** Each section has its own address: the page's address followed by `#about`, `#workbench`, `#projects`, `#work` or `#contact`. Opening one lands on that section:
  - **SEC-9-1** `#about`: the top of the page;
  - **SEC-9-2** `#contact`: the bottom of the page, with Contact's title in the lower half of the window;
  - **SEC-9-3** any other: the section's title just below the header.

## Fireworks

- **FW-1** On a phone, fireworks go off on About's name, punchline and role words, and on every section's title and tagline. They never go off on the following (`design/specs/common/page-skeleton.md › FW-7-2`):
  - **FW-1-1** the demo: the video with its caption (`design/specs/product-section.md`);
  - **FW-1-2** a display box (`design/specs/common/display-box.md`).

## Motion

- **MO-1** Clicking a header link, the brand or a dot scrolls smoothly to that section.
  - **MO-1-1** Reduced motion: the page jumps there at once.
- **MO-6** A dot's name (RL-5) fades in over about 0.2 seconds, and fades out the same way when it goes.
  - **MO-6-1** Reduced motion: it shows and goes at once.
- **MO-7** A header link's text darkens or lightens over about 0.2 seconds: when you point at it (HD-4), and when its section becomes or stops being the current one (HD-3).
  - **MO-7-1** Reduced motion: at once.
- **MO-8** Whenever a dot changes how it looks (RL-4), it changes colour and size over about 0.25 seconds.
  - **MO-8-1** Reduced motion: at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Go to a section | click a section link in the header | the page scrolls to that section (MO-1), and it becomes the current section (HD-3, and on desktop RL-4) |
| A2 | Back to the top | click the brand in the header | the page scrolls to About (MO-1), and on desktop the fill is empty (RL-2) |
| A3 | Go to a section | click a dot on the rail, on desktop | the same as A1 |
| A5 | See a dot's name | point at a dot on the rail, on desktop | its name shows (RL-5) |
| A7 | Read on | scroll the page | the current section (R1) follows, and on desktop the fill (RL-2) |

## Rules

- **R1** A section becomes the current one when it reaches the upper half of the window. At the bottom of the page, the last section is current.
- **R2** The page only scrolls up and down, never sideways.
- **R3** The page stops wherever you stop scrolling. It never pulls you to the start of a section.
- **R4** Clicking View more on a box whose thing has a page of its own (`design/specs/common/display-box.md › A1`) keeps the spot you left.
- **R5** The spot you left is forgotten whenever the page opens again in the tab you left it in, whether a way back opened it or not.

## Journeys

- **J1 Reading the page - desktop**, with the system set to light:
  - **J1-1** open the page (`design/specs/common/page-skeleton.md › ST-1`): it's in `paper`, About is current, and the fill is empty
  - **J1-2** scroll down one window (A7): Mars Workbench is current, so **Product** is underlined, and the first dot is passed
  - **J1-3** click **Projects** in the header (A1): Projects is at the top and current
  - **J1-4** point at the fourth dot (A5): it shows **04 Work**
  - **J1-5** click the fourth dot (A3): Work is at the top and current
  - **J1-6** click the seal (`design/specs/common/page-skeleton.md › A1`): the page is in `ink`, and the seal shows 纸
  - **J1-7** click **Contact** in the header (A1): the page is at the bottom, Contact is current, and the fill is full
  - **J1-8** click the brand (A2): About is at the top, and the fill is empty
  - **J1-9** reload: the page is in `paper` again (`design/specs/common/page-skeleton.md › ST-4-2`)
- **J2 Reading the page - mobile**: J1 on a phone, with the same steps, except:
  - **J2-1** a phone has no rail (RL-1), so no step looks at the fill or the rail's dots
  - **J2-2** open the page: the brand is only its red dot
  - **J2-3** point at the fourth dot: left out
  - **J2-4** click the fourth dot: click **Work** in the header instead (A1): Work is at the top and current
