# Home (/v1)

## Context

- Header: a bar at the top of the page with the brand, the five section links and the seal.
- Rail: a line down the right side, with one dot for each section.
- Body - sections: five sections. Mars Workbench has content; the other four are each only a title for now.
  - About (#9)
  - Mars Workbench (#10): its title, a tagline, the demo and four section cards.
    - Demo: a demo of the product. It isn't designed yet (#21), so a placeholder keeps its place.
    - Section card: one of four cards, **Design**, **Engineering**, **Product** and **Future**. They look and work the same, and differ only in what they hold.
    - Case: one thing a section card tells about. It has a drawing, a title and a description. A drawing is a concept illustration, never a screenshot. Each card holds three cases for now, and their titles, descriptions and drawings are placeholders until the owner writes each one.
    - Carousel: how a card shows its cases: one at a time, moving one case forward or back.
    - Seal strip: the strip across the top of a card, with the card's name and its position. It isn't the seal in the header.
    - Drawing area: the part of a card that shows the current case's drawing.
    - Peek: a narrow strip of the next or the previous case's drawing, at one edge of the drawing area. It is also the button that goes to that case.
    - Position: which case a card shows, written as the case's number and how many the card holds, such as **1 / 3**.
    - Detail page: a case's own page. It isn't designed yet (#14), so the **Coming soon** banner stands in for it.
  - Projects (#11)
  - Work (#12)
  - Contact (#13)
- Fireworks: small pencil fireworks that go off in the background.
- Themes: `paper` (light) and `ink` (dark).
- Seal: the red stamp in the header that switches the theme.
- Sheet: on desktop, the lighter paper in the middle that the sections sit on, with darker paper on either side.
- Current section: the section you're reading (R1).
- Address: the page is at `/v1` for now. It moves to `/` once every section is done (#7).

## States

- **ST-1** The page opens in the system's theme, and the seal shows it (TH-1):
  - system set to light: `paper`;
  - system set to dark: `ink`.
- **ST-2** Until you press the seal, the page follows the system. If you change the system's light or dark setting while the page is open, the page changes with it.
- **ST-3** Once you press the seal, the page stays on the theme you picked, even if the system's setting changes.
- **ST-4** A theme you pick lasts for this visit only. Reloading opens the page in the system's theme again.
- *(pending)* **ST-5** When the page opens, every section card shows its first case. At the first case, the next case's drawing peeks in on the right of the drawing area, and nothing is on the left.
- *(pending)* **ST-6** At a middle case, the next case's drawing peeks in on the right, and an arrow is on the left (WB-10).
- *(pending)* **ST-7** At the last case, the previous case's drawing peeks in on the left, and nothing is on the right.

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

- *(removing)* **SEC-1** Five sections, in this order, each showing only its title: **About**, **Mars Workbench**, **Projects**, **Work**, **Contact**. Replaced by SEC-5.
- *(pending)* **SEC-5** Five sections, in this order: **About**, **Mars Workbench**, **Projects**, **Work**, **Contact**. Mars Workbench shows its title and its content (WB-1). The other four show only their title.
- **SEC-2** Each section is as tall as its content. With no content yet, each is one window tall.
- **SEC-3** Where the sections sit:
  - desktop: on the sheet;
  - phone: across the full width, on one paper.
- **SEC-4** Each section has its own address: the page's address followed by `#about`, `#workbench`, `#projects`, `#work` or `#contact`. Opening one lands on that section, with its title below the header.

## Mars Workbench

- *(pending)* **WB-1** The section shows, from top to bottom: its title, a tagline, the demo's placeholder and the four section cards.
- *(pending)* **WB-18** The demo's placeholder is a frame with a dashed edge, and reads **Demo**:
  - desktop: the frame is wider than it is tall;
  - phone: the frame is taller than it is wide.
- *(pending)* **WB-2** The cards sit one to a row, in the order **Design**, **Engineering**, **Product**, **Future**, on desktop and on a phone alike.

### Card

- *(pending)* **WB-3** A card has three parts, from top to bottom: the seal strip, the drawing area and the text.
- *(pending)* **WB-4** A card looks the same when you point at it or press it. Only its peek (WB-11) and View more (WB-15) change.
- *(pending)* **WB-5** A card is the same height whichever case it shows: the height that the case with the tallest text needs.

### Seal strip

- *(pending)* **WB-6** The left of the seal strip shows a red dot, then the card's name. The strip itself has no red background.
- *(pending)* **WB-7** The right end of the seal strip shows the position. It changes with the case.

### Carousel

- *(pending)* **WB-8** The drawing area shows the whole drawing of the current case, and a peek at one edge. The peek is about a fifteenth of the drawing area's width. ST-5 to ST-7 say which edge.
- *(pending)* **WB-9** A peek has a chevron in its middle, pointing the way the peek goes: right on the right edge, left on the left edge.
- *(pending)* **WB-10** The arrow at a middle case is a bare chevron, with no circle or plate behind it. It sits over the left edge of the drawing, halfway up the drawing area.
- *(pending)* **WB-11** Pointing at a peek:
  - desktop: the whole strip darkens a little;
  - phone: nothing changes.

### Text

- *(pending)* **WB-12** The text is the current case's: its title on the left, **View more** at the right end of the same line, and its description below.
- *(pending)* **WB-13** A description can be any length. It shows on at most two lines, and a longer one is cut there with an ellipsis.
- *(pending)* **WB-14** View more is small red text followed by an arrow, **→**. It looks the same as the read-more link in the Work section (#12).
- *(pending)* **WB-15** Pointing at View more:
  - desktop: it gets an underline;
  - phone: nothing changes.

### Coming soon banner

- *(pending)* **WB-16** The banner reads **Coming soon**. It shows below the header, in the middle of the window's width, and goes by itself after about 1.3 seconds.
- *(pending)* **WB-17** Only one banner shows at a time. Pressing View more while the banner shows starts its time (WB-16) again.

## Theme

- **TH-1** The seal shows 墨 in `paper` and 纸 in `ink`, from the moment the page appears.
- **TH-2** Pressing the seal switches the whole page to the other theme, the fireworks included.
- **TH-3** The seal's hint, **Switch paper and ink**:
  - desktop: it shows as soon as you point at the seal, with no wait, or when the seal has keyboard focus;
  - phone: no hint shows.

## Fireworks

- **FW-1** Fireworks go off in the background, behind the content. They never block a click.
- **FW-2** Where they go off:
  - desktop: only in the margins on either side of the sheet;
  - phone: anywhere, but never on a section title, the header or the rail: neither where a firework bursts nor along the trail it rises on.
- **FW-3** The most on screen at once:
  - desktop: 22;
  - phone: 12.
- **FW-4** Each firework has its own random colour, lighter in `ink`.
- **FW-5** Fireworks scroll with the page.
- **FW-6** Two fireworks never burst on top of each other.

## Motion

- **MO-1** Clicking a header link, the brand or a dot scrolls smoothly to that section.
  - Reduced motion: the page jumps there at once.
- **MO-2** Each firework lasts about 1.3 seconds: it rises, bursts and fades, then it's gone. New ones keep going off, up to the most on screen (FW-3).
  - Reduced motion: the fireworks stand still. Still ones are drawn from the top of the page to the bottom, in the places FW-2 allows.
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
- *(pending)* **MO-9** When a section card changes case, its drawing area scrolls smoothly to the new drawing. Its text fades out while the new text fades in, over about 0.25 seconds. Once both have ended, the card is as it is at rest, at the same height (WB-5).
  - Reduced motion: the drawing and the text change at once.
- *(pending)* **MO-10** An arrow that can no longer be used fades out over about 0.2 seconds, and can't be pressed once it's gone: the arrow on the left when the card reaches its first case, and the chevron on the right when it reaches its last. It fades in the same way when it can be used again.
  - Reduced motion: it goes and comes back at once.
- *(pending)* **MO-11** A peek darkens (WB-11) over about 0.2 seconds.
  - Reduced motion: at once.
- *(pending)* **MO-12** When View more is pressed (A12), the Coming soon banner (WB-16) fades in over about 0.2 seconds. It fades out when its time is up.
  - Reduced motion: it shows and goes at once.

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
| *(pending)* A8 | Go to the case that peeks | click a peek on a section card | the card shows that case (MO-9), and its position changes (WB-7) |
| *(pending)* A9 | Go back a case | click the arrow on the left of a section card, at a middle case | the card shows the previous case, as in A8 |
| *(pending)* A10 | Change case by swiping | swipe sideways on a card's drawing area, with a finger or on a trackpad | a swipe to the left shows the next case, and one to the right the previous case, as in A8 |
| *(pending)* A11 | Change case from the keyboard | press the left or the right arrow key while a card's drawing area has keyboard focus | the card shows the previous or the next case, as in A8 |
| *(pending)* A12 | Open a case | click View more on a section card | the case's detail page opens. Until the detail pages exist, the Coming soon banner shows instead (WB-16, MO-12) |
| *(pending)* A13 | See that a peek can be pressed | point at a peek, on desktop | the whole strip darkens a little (WB-11, MO-11) |
| *(pending)* A14 | See that View more can be pressed | point at View more, on desktop | it gets an underline (WB-15) |

## Rules

- **R1** A section becomes the current one when it reaches the upper half of the window. At the bottom of the page, the last section is current.
- **R2** The page only scrolls up and down, never sideways.
- **R3** The page stops wherever you stop scrolling. It never pulls you to the start of a section.
- *(pending)* **R4** Only View more opens a case. Clicking the current case's drawing, title or description does nothing.
- *(pending)* **R5** A section card moves one case at a time. A swipe always stops on one case, never between two.
- *(pending)* **R6** A card doesn't wrap around: going back from the first case, or forward from the last, does nothing.
- *(pending)* **R7** Each card moves on its own: changing one card's case leaves the other three where they were.
- *(pending)* **R8** A card holds at most three cases. Left open on purpose: a card with only one case.

## Journeys

- **J1 Reading the page - desktop**, with the system set to light:
  - open the page (ST-1): it's in `paper`, About is current, and the fill is empty
  - scroll down one window (A7): Mars Workbench is current, so **Product** is underlined, and the first dot is passed
  - click **Projects** in the header (A1): Projects is at the top and current
  - point at the fourth dot (A5): it shows **04 Work**
  - click the fourth dot (A3): Work is at the top and current
  - click the seal (A4): the page is in `ink`, and the seal shows 纸
  - scroll to the bottom (A7): Contact is current, and the fill is full
  - click the brand (A2): About is at the top, and the fill is empty
  - reload: the page is in `paper` again (ST-4)
- **J2 Reading the page - mobile**: J1 on a phone, with the same steps, except:
  - open the page: the brand is only its red dot
  - point at the fourth dot: no name shows on a phone (RL-5), so this step is left out
- *(pending)* **J3 Looking through the cases - desktop**, with three cases in every card:
  - scroll to Mars Workbench (A7): every card shows its first case, **1 / 3** (ST-5)
  - click the peek on the Design card twice (A8): it shows its third case, **3 / 3**, and the second case's drawing peeks in on the left (ST-7)
  - click that peek on the left (A8): the Design card shows its second case, **2 / 3** (ST-6)
  - put keyboard focus on the Engineering card's drawing area and press the right arrow key (A11): the Engineering card shows **2 / 3**, and the Design card is still at **2 / 3** (R7)
  - click View more on the Engineering card (A12): the Coming soon banner shows
- *(pending)* **J4 Looking through the cases - mobile**: J3 on a phone, with the same steps, except:
  - press the right arrow key: on a phone, swipe the Engineering card's drawing area to the left instead (A10)
