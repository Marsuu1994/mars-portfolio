# Product section (/v1#workbench)

## Context

- Product section: the second section of the home page, titled **Mars Workbench**. Its link in the header reads **Product**. The page around it, with its header, rail, fireworks and themes, is in [home.md](./home.md).
- Section - parts, from top to bottom:
  - Title: **Mars Workbench**.
  - Tagline: one line under the title.
  - Demo: a demo of the product. It isn't designed yet (#21), so a placeholder keeps its place.
  - Section cards: four cards, **Design**, **Engineering**, **Product** and **Future**. They look and work the same, and differ only in what they hold.
- Section card - parts, from top to bottom:
  - Seal strip: the strip across the top of a card, with the card's name and its position. It isn't the seal in the header.
  - Drawing area: the part of a card that shows the current case's drawing.
  - Text: the current case's title and description, and View more.
- Case: one thing a section card tells about. It has a drawing, a title and a description. A drawing is a concept illustration, never a screenshot. Each card holds three cases for now, and their titles, descriptions and drawings are placeholders until the owner writes each one.
- Carousel: how a card shows its cases: one at a time, moving one case forward or back.
- Peek: a narrow strip of the next or the previous case's drawing, at one edge of the drawing area. It is also the button that goes to that case.
- Position: which case a card shows, written as the case's number and how many the card holds, such as **1 / 3**.
- View more: the link to a case's detail page.
- Detail page: a case's own page. It isn't designed yet (#14), so the Coming soon banner stands in for it.
- Coming soon banner: a small banner that shows for a moment when View more is pressed.

## States

- *(pending)* **ST-1** When the page opens, every section card shows its first case. At the first case, the next case's drawing peeks in on the right of the drawing area, and nothing is on the left.
- *(pending)* **ST-2** At a middle case, the next case's drawing peeks in on the right, and an arrow is on the left (DRAW-3).
- *(pending)* **ST-3** At the last case, the previous case's drawing peeks in on the left, and nothing is on the right.

## Section

- *(pending)* **SEC-1** The section shows, from top to bottom: its title, the tagline, the demo's placeholder and the four section cards.
- *(pending)* **SEC-2** The demo's placeholder is a frame with a dashed edge, and reads **Demo**:
  - desktop: the frame is wider than it is tall;
  - phone: the frame is taller than it is wide.
- *(pending)* **SEC-3** The cards sit one to a row, in the order **Design**, **Engineering**, **Product**, **Future**, on desktop and on a phone alike.

## Section card

- *(pending)* **CARD-1** A card has three parts, from top to bottom: the seal strip, the drawing area and the text.
- *(pending)* **CARD-2** A card looks the same when you point at it or press it. Only its peek (DRAW-4) and View more (TXT-4) change.
- *(pending)* **CARD-3** A card is the same height whichever case it shows: the height that the case with the tallest text needs.

### Seal strip

- *(pending)* **SEAL-1** The left of the seal strip shows a red dot, then the card's name. The strip itself has no red background.
- *(pending)* **SEAL-2** The right end of the seal strip shows the position. It changes with the case.

### Drawing area

- *(pending)* **DRAW-1** The drawing area shows the whole drawing of the current case, and a peek at one edge. The peek is about a fifteenth of the drawing area's width. ST-1 to ST-3 say which edge.
- *(pending)* **DRAW-2** A peek has a chevron in its middle, pointing the way the peek goes: right on the right edge, left on the left edge.
- *(pending)* **DRAW-3** The arrow at a middle case is a bare chevron, with no circle or plate behind it. It sits over the left edge of the drawing, halfway up the drawing area.
- *(pending)* **DRAW-4** Pointing at a peek:
  - desktop: the whole strip darkens a little;
  - phone: nothing changes.

### Text

- *(pending)* **TXT-1** The text is the current case's: its title on the left, **View more** at the right end of the same line, and its description below.
- *(pending)* **TXT-2** A description can be any length. It shows on at most two lines, and a longer one is cut there with an ellipsis.
- *(pending)* **TXT-3** View more is small red text followed by an arrow, **→**. It looks the same as the read-more link in the Work section (#12).
- *(pending)* **TXT-4** Pointing at View more:
  - desktop: it gets an underline;
  - phone: nothing changes.

## Coming soon banner

- *(pending)* **BAN-1** The banner reads **Coming soon**. It shows below the home page's header, in the middle of the window's width, and goes by itself after about 1.3 seconds.
- *(pending)* **BAN-2** Only one banner shows at a time. Pressing View more while the banner shows starts its time (BAN-1) again.

## Motion

- *(pending)* **MO-1** When a section card changes case, its drawing area scrolls smoothly to the new drawing. Its text fades out while the new text fades in, over about 0.25 seconds. Once both have ended, the card is as it is at rest, at the same height (CARD-3).
  - Reduced motion: the drawing and the text change at once.
- *(pending)* **MO-2** An arrow that can no longer be used fades out over about 0.2 seconds, and can't be pressed once it's gone: the arrow on the left when the card reaches its first case, and the chevron on the right when it reaches its last. It fades in the same way when it can be used again.
  - Reduced motion: it goes and comes back at once.
- *(pending)* **MO-3** A peek darkens (DRAW-4) over about 0.2 seconds.
  - Reduced motion: at once.
- *(pending)* **MO-4** When View more is pressed (A5), the Coming soon banner (BAN-1) fades in over about 0.2 seconds. It fades out when its time is up.
  - Reduced motion: it shows and goes at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| *(pending)* A1 | Go to the case that peeks | click a peek on a section card | the card shows that case (MO-1), and its position changes (SEAL-2) |
| *(pending)* A2 | Go back a case | click the arrow on the left of a section card, at a middle case | the card shows the previous case, as in A1 |
| *(pending)* A3 | Change case by swiping | swipe sideways on a card's drawing area, with a finger or on a trackpad | a swipe to the left shows the next case, and one to the right the previous case, as in A1 |
| *(pending)* A4 | Change case from the keyboard | press the left or the right arrow key while a card's drawing area has keyboard focus | the card shows the previous or the next case, as in A1 |
| *(pending)* A5 | Open a case | click View more on a section card | the case's detail page opens. Until the detail pages exist, the Coming soon banner shows instead (BAN-1, MO-4) |
| *(pending)* A6 | See that a peek can be pressed | point at a peek, on desktop | the whole strip darkens a little (DRAW-4, MO-3) |
| *(pending)* A7 | See that View more can be pressed | point at View more, on desktop | it gets an underline (TXT-4) |

## Rules

- *(pending)* **R1** Only View more opens a case. Clicking the current case's drawing, title or description does nothing.
- *(pending)* **R2** A section card moves one case at a time. A swipe always stops on one case, never between two.
- *(pending)* **R3** A card doesn't wrap around: going back from the first case, or forward from the last, does nothing.
- *(pending)* **R4** Each card moves on its own: changing one card's case leaves the other three where they were.
- *(pending)* **R5** A card holds at most three cases. Left open on purpose: a card with only one case.

## Journeys

- *(pending)* **J1 Looking through the cases - desktop**, with three cases in every card:
  - open the home page and scroll to Mars Workbench: every card shows its first case, **1 / 3** (ST-1)
  - click the peek on the Design card twice (A1): it shows its third case, **3 / 3**, and the second case's drawing peeks in on the left (ST-3)
  - click that peek on the left (A1): the Design card shows its second case, **2 / 3** (ST-2)
  - put keyboard focus on the Engineering card's drawing area and press the right arrow key (A4): the Engineering card shows **2 / 3**, and the Design card is still at **2 / 3** (R4)
  - click View more on the Engineering card (A5): the Coming soon banner shows
- *(pending)* **J2 Looking through the cases - mobile**: J1 on a phone, with the same steps, except:
  - press the right arrow key: on a phone, swipe the Engineering card's drawing area to the left instead (A3)
