# Home (/v1)

## Context

- Header: a bar at the top of the page with the brand, the five section links and the seal.
- Rail: a line down the right side, with one dot for each section.
- Body - sections: five sections. About, Mars Workbench and Contact have content, and the other two are each only a title for now.
  - About (#9): the first section, with the name, the punchline and the role words. What it shows is in its own spec, [about-section.md](./about-section.md).
  - Mars Workbench (#10): the product section. What it shows is in its own spec, [product-section.md](./product-section.md).
  - Projects (#11)
  - Work (#12)
  - Contact (#13): the last section, with a short line under its title and three ways to reach Mars.
- Fireworks: small pencil fireworks that go off in the background.
- Themes: `paper` (light) and `ink` (dark).
- Seal: the red stamp in the header that switches the theme.
- Sheet: on desktop, the lighter paper in the middle that the sections sit on, with darker paper on either side.
- Current section: the section you're reading (R1).
- Contact line: one way to reach Mars, a name (**Email**, **LinkedIn** or **GitHub**) and an address you can click.
- Address: the page is at `/v1` for now. It moves to `/` once every section is done (#7).

## States

- **ST-1** The page opens in the system's theme, and the seal shows it (TH-1):
  - system set to light: `paper`;
  - system set to dark: `ink`.
- **ST-2** Until you press the seal, the page follows the system. If you change the system's light or dark setting while the page is open, the page changes with it.
- **ST-3** Once you press the seal, the page stays on the theme you picked, even if the system's setting changes.
- **ST-4** A theme you pick lasts for this visit only. Reloading opens the page in the system's theme again.

## Header

- **HD-1** The header stays at the top while you scroll.
- **HD-2** The header shows, from left to right:
  - the brand:
    - desktop: a red dot and **Mars**;
    - phone: only the red dot;
  - five links: **About**, **Product**, **Projects**, **Work**, **Contact**;
  - the seal.
- **HD-3** The current section's link has darker text and a red underline. Only that link has the underline.
- **HD-4** Pointing at a link:
  - desktop: its text darkens;
  - phone: nothing changes.

## Rail

- **RL-1** The rail stays on the right, in the middle of the window, while you scroll. It has one dot for each section, top to bottom in the sections' order.
- **RL-2** A red fill grows down the rail as you scroll. It's empty at the top of the page and full at the bottom.
- **RL-3** Each dot marks where its section starts on the page. When a section's start is at the top of the window, the fill reaches that section's dot.
- **RL-4** A dot looks one of three ways:
  - before the current section: filled red;
  - the current section: filled red and bigger;
  - after the current section: hollow.
- **RL-5** A dot's name:
  - desktop: pointing at a dot shows its number and title, **01 About**, **02 Mars Workbench**, **03 Projects**, **04 Work**, **05 Contact**;
  - phone: no name shows.
- **RL-6** When a section changes size, the dots move to match (RL-3).

## Body - sections

- *(removing)* **SEC-5** Five sections, in this order: **About**, **Mars Workbench**, **Projects**, **Work**, **Contact**. Mars Workbench shows its title and its content, which [product-section.md](./product-section.md) describes, and Contact its title and its content (CT-1). The other three show only their title. Replaced by SEC-7.
- *(pending)* **SEC-7** Five sections, in this order:
  - **About**: its content, which [about-section.md](./about-section.md) describes (LAY-1);
  - **Mars Workbench**: its title and its content, which [product-section.md](./product-section.md) describes;
  - **Projects** and **Work**: WIP (work in progress), not built yet, so each shows only its title for now;
  - **Contact**: its title and its content (CT-1).
- *(removing)* **SEC-2** Each section is as tall as its content, except Contact, whose height CT-3 gives. With no content yet, each is one window tall. Replaced by SEC-8.
- *(pending)* **SEC-8** Each section is as tall as its content, except About, whose height [about-section.md](./about-section.md) LAY-2 gives, and Contact, whose height CT-3 gives. A section with no content yet is one window tall.
- **SEC-3** Where the sections sit:
  - desktop: on the sheet;
  - phone: across the full width, on one paper.
- **SEC-6** Where a section's content sits in it:
  - desktop: across the sheet, with the same margin on its left and its right;
  - phone: to the left of the rail, so the rail is on the right of every section's content and never on it.
- *(removing)* **SEC-4** Each section has its own address: the page's address followed by `#about`, `#workbench`, `#projects`, `#work` or `#contact`. Replaced by SEC-9. Opening one lands on that section:
  - `#contact`: the bottom of the page, with Contact's title in the lower half of the window;
  - any other: the section's title below the header.
- *(pending)* **SEC-9** Each section has its own address: the page's address followed by `#about`, `#workbench`, `#projects`, `#work` or `#contact`. Opening one lands on that section:
  - `#about`: the top of the page;
  - `#contact`: the bottom of the page, with Contact's title in the lower half of the window;
  - any other: the section's title just below the header.

## Contact

- *(pending)* **CT-1** Contact shows, from top to bottom: its title **Contact**, the line **Write me a letter.**, and three contact lines.
- *(pending)* **CT-2** The three contact lines, in this order: **Email**, **LinkedIn**, **GitHub**. Each shows its name with its address below it.
  - desktop: the three sit side by side in one row;
  - phone: one line under the other.
- *(pending)* **CT-3** Contact is at least 60% of the window tall, with its content halfway down it. When its content is taller, Contact is as tall as its content.
- *(pending)* **CT-4** The three addresses, shown and opened: **cljmars@gmail.com**, **linkedin.com/in/liangjun-chu** and **github.com/marsuu1994**.

## Theme

- **TH-1** The seal shows 墨 in `paper` and 纸 in `ink`, from the moment the page appears.
- **TH-2** Pressing the seal switches the whole page to the other theme, the fireworks included.
- **TH-3** The seal's hint, **Switch paper and ink**:
  - desktop: it shows as soon as you point at the seal, with no wait, or when the seal has keyboard focus;
  - phone: no hint shows.

## Fireworks

- **FW-1** Fireworks go off in the background, behind the content. They never block a click.
- *(removing)* **FW-2** Replaced by FW-7. Where they go off:
  - desktop: only in the margins on either side of the sheet;
  - phone: anywhere, but never on a section title, the header or the rail: neither where a firework bursts nor along the trail it rises on.
- *(pending)* **FW-7** Where they go off:
  - desktop: only in the margins on either side of the sheet;
  - phone: anywhere, but never on a section title, on About's name, punchline or role words, on the header or on the rail: neither where a firework bursts nor along the trail it rises on.
- **FW-3** The most on screen at once:
  - desktop: 22;
  - phone: 12.
- **FW-4** Each firework has its own random colour, lighter in `ink`.
- **FW-5** Fireworks scroll with the page.
- **FW-6** Two fireworks never burst on top of each other.

## Motion

- **MO-1** Clicking a header link, the brand or a dot scrolls smoothly to that section.
  - Reduced motion: the page jumps there at once.
- *(removing)* **MO-2** Replaced by MO-9. Each firework lasts about 1.3 seconds: it rises, bursts and fades, then it's gone. New ones keep going off, up to the most on screen (FW-3).
  - Reduced motion: the fireworks stand still. Still ones are drawn from the top of the page to the bottom, in the places FW-2 allows.
- *(pending)* **MO-9** Each firework lasts about 1.3 seconds: it rises, bursts and fades, then it's gone. New ones keep going off, up to the most on screen (FW-3).
  - Reduced motion: the fireworks stand still. Still ones are drawn from the top of the page to the bottom, in the places FW-7 allows.
- **MO-3** Pressing the seal plays a quick stamp, about 0.4 seconds. Then the seal is back as it was.
  - Reduced motion: no stamp.
- **MO-4** Pointing at and pressing the seal:
  - desktop: pointed at, it turns a little and grows a little over about 0.25 seconds, and goes back the same way when the pointer leaves;
  - phone: pointing does nothing;
  - pressed, on both: it shrinks a little while held, and is back as it was once let go;
  - reduced motion: on desktop it still turns and grows, and on both it still shrinks while pressed, without the animation.
- **MO-5** Pressing the seal fades every colour on the page to the new theme together, over about 0.45 seconds. Fireworks already on screen change colour at once.
  - Reduced motion: the theme switches at once.
  - A change of the system's setting (ST-2) switches the page at once, without the fade.
- **MO-6** A dot's name (RL-5) and the seal's hint (TH-3) fade in over about 0.2 seconds, and fade out the same way when they go.
  - Reduced motion: they show and go at once.
- **MO-7** A header link's text darkens or lightens over about 0.2 seconds: when you point at it (HD-4), and when its section becomes or stops being the current one (HD-3).
  - Reduced motion: at once.
- **MO-8** Whenever a dot changes how it looks (RL-4), it changes colour and size over about 0.25 seconds.
  - Reduced motion: at once.
- *(pending)* **MO-10** A contact address's underline (A10) shows and goes at once, with no fade.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Go to a section | click a section link in the header | the page scrolls to that section (MO-1), and it becomes the current section (HD-3, RL-4) |
| A2 | Back to the top | click the brand in the header | the page scrolls to About (MO-1), and the fill is empty (RL-2) |
| A3 | Go to a section | click a dot on the rail | the same as A1 |
| A4 | Switch the theme | click the seal in the header | the page switches theme (TH-2, MO-5), and the seal plays its stamp (MO-3) |
| A5 | See a dot's name | point at a dot on the rail, on desktop | its name shows (RL-5) |
| A6 | See what the seal does | point at the seal, on desktop | its hint shows (TH-3), and it turns and grows a little (MO-4) |
| A7 | Read on | scroll the page | the fill (RL-2) and the current section (R1) follow |
| *(pending)* A8 | Write to Mars | click the Email address in Contact | the mail app opens a new email to that address |
| *(pending)* A9 | Visit Mars's profile | click the LinkedIn or GitHub address in Contact | that profile opens in a new tab, and the page stays open in its own tab |
| *(pending)* A10 | See that an address can be clicked | point at a contact address, on desktop | the address is underlined (MO-10); on a phone nothing changes |

## Rules

- **R1** A section becomes the current one when it reaches the upper half of the window. At the bottom of the page, the last section is current.
- **R2** The page only scrolls up and down, never sideways.
- **R3** The page stops wherever you stop scrolling. It never pulls you to the start of a section.
- *(pending)* **R4** In Contact only the addresses can be clicked; a contact line's name can't.
- *(pending)* **R5** A contact address is text you can select and copy.

## Journeys

- **J1 Reading the page - desktop**, with the system set to light:
  - open the page (ST-1): it's in `paper`, About is current, and the fill is empty
  - scroll down one window (A7): Mars Workbench is current, so **Product** is underlined, and the first dot is passed
  - click **Projects** in the header (A1): Projects is at the top and current
  - point at the fourth dot (A5): it shows **04 Work**
  - click the fourth dot (A3): Work is at the top and current
  - click the seal (A4): the page is in `ink`, and the seal shows 纸
  - click **Contact** in the header (A1): the page is at the bottom, Contact is current, and the fill is full
  - point at the GitHub address (A10): it's underlined
  - click the GitHub address (A9): GitHub opens in a new tab, and the page stays where it was
  - click the Email address (A8): a new email to Mars opens in the mail app
  - click the brand (A2): About is at the top, and the fill is empty
  - reload: the page is in `paper` again (ST-4)
- **J2 Reading the page - mobile**: J1 on a phone, with the same steps, except:
  - open the page: the brand is only its red dot
  - point at the fourth dot: no name shows on a phone (RL-5), so this step is left out
  - point at the GitHub address: nothing changes on a phone (A10), so this step is left out
