# Product section (/v1#workbench)

## Context

- Product section: the second section of the home page, titled **Mars Workbench**. Its link in the header reads **Product**. The page around it, with its header, its rail on the right on desktop, its sheet, fireworks and themes, is in [home.md](./home.md).
- Section - parts, from top to bottom:
  - Title: **Mars Workbench**.
  - Tagline: one line under the title.
  - Demo (#10): the demo video, with its caption under it.
  - Section cards: four cards, **Design**, **Engineering**, **Product** and **Future**. They look and work the same, and differ only in what they hold.
- Demo video: a short video of Mars Workbench in use. The owner opens an empty board, plans the week with Claude in the Claude app, goes back to find the plan on the board, and then uses it day to day. The video is made in a repository of its own, which also decides what happens inside it. This spec only says how the section shows it. It comes in two versions:
  - desktop version: a laptop and a phone side by side;
  - mobile version: the phone alone.
- Poster: the picture the demo video shows before it plays. It is the moment the plan lands on the board, on every device in the video.
- Play button and Replay button: the two buttons that can show in the middle of the demo video. They read **Play** and **Replay**.
- Caption: a line of small text under the demo video, saying how the video was made.
- Section card: a display box ([common/display-box.md](./common/display-box.md)) holding up to three cases (R6). The case, the carousel, the peek and the position are the display box's terms.
- Drawing area: the box's picture on a section card, which shows the current case's drawing.
- Case (display-box.md): each card holds three for now, and their titles, descriptions and drawings are placeholders until the owner writes each one.
- View more: the link to a case's detail page ([display-box.md](./common/display-box.md)).
- Detail page: a case's own page. It isn't designed yet (#14), so the Coming soon banner ([display-box.md](./common/display-box.md)) stands in for it.

## States

- *(removing)* **ST-1** When the page opens, every section card shows its first case. At the first case, the next case's drawing peeks in on the right of the drawing area, and nothing is on the left. Replaced by display-box.md BOX-14.
- *(removing)* **ST-2** At a middle case, the next case's drawing peeks in on the right, and an arrow is on the left (DRAW-3). Replaced by display-box.md BOX-14.
- *(removing)* **ST-3** At the last case, the previous case's drawing peeks in on the left, and nothing is on the right. Replaced by display-box.md BOX-14.

## Section

- **SEC-4** The section shows, from top to bottom: its title, the tagline, the demo video, its caption and the four section cards.
- **SEC-5** The cards sit in the order **Design**, **Engineering**, **Product**, **Future**, all four the same width:
  - **SEC-5-1** wide desktop: two to a row, **Design** and **Engineering** in the first row, **Product** and **Future** in the second;
  - **SEC-5-2** desktop and phone: one to a row, from top to bottom.

## Demo

- **DEMO-1** The demo video is as wide as the section's content. Which version shows:
  - **DEMO-1-1** desktop: the desktop version, wider than it is tall;
  - **DEMO-1-2** phone: the mobile version, taller than it is wide.
- **DEMO-2** The demo video has no sound and no controls of its own, such as a play bar or a full-screen button. It plays inside the page, on a phone too, never full screen.
- **DEMO-3** Until the demo video starts, it shows its poster.
- **DEMO-4** The first time at least half of the demo video is in the window, it starts playing from the beginning.
- **DEMO-5** While the demo video plays, it pauses when less than half of it is in the window. When half of it is back in the window, it goes on from where it paused.
  - **DEMO-5-1** Reduced motion: the same, once the Play button has been pressed (A11).
- **DEMO-6** The demo video plays once and doesn't loop. When it ends, it stays on its last picture, and the Replay button shows in its middle.
- **DEMO-7** When the system asks for reduced motion, the demo video doesn't start by itself (DEMO-4). It shows its poster with the Play button in its middle until the Play button is pressed (A11), unless it can't be loaded (DEMO-8).
- **DEMO-8** When the demo video can't be loaded, it keeps showing its poster, with no button.
- **DEMO-9** Changing the theme leaves the demo video as it is: it looks the same in both themes, and it doesn't stop or start.
- **DEMO-10** When the window changes between the desktop and the phone layout while the page is open, such as a tablet turned on its side, the other version takes the demo video's place (DEMO-1). It starts over as it does when the page opens: it shows its poster until it starts (DEMO-3, DEMO-4).

### Caption

- **CAP-1** The caption reads **\*Product demo with real data, the Claude chat is translated into English and trimmed for speed**, with no line break of its own:
  - **CAP-1-1** desktop: on one line;
  - **CAP-1-2** phone: it wraps onto more lines wherever it runs out of room.

## Section card

- *(removing)* **CARD-4** Apart from View more (display-box.md BOX-7), the only parts of a card that change when you point at them are its peek and its arrow (DRAW-4). Replaced by display-box.md BOX-20.
- *(removing)* **CARD-5** A card is the same height whichever case it shows. Replaced by CARD-6 and display-box.md BOX-24:
  - *(removing)* **CARD-5-1** wide desktop: the two cards in a row are the same height, the height that the case with the tallest text in either card needs;
  - *(removing)* **CARD-5-2** desktop and phone: the height that the case with the tallest text in that card needs.
- *(pending)* **CARD-6** A card is the same height whichever case it shows:
  - *(pending)* **CARD-6-1** wide desktop: the two cards in a row are the same height, the height that the case with the tallest text in either card needs, which can be taller than display-box.md BOX-24 alone makes it;
  - *(pending)* **CARD-6-2** desktop and phone: the height display-box.md BOX-24 gives it.

### Seal strip

- *(removing)* **SEAL-2** The right end of the seal strip shows the position. It changes with the case. Replaced by display-box.md BOX-15.

### Drawing area

- *(removing)* **DRAW-1** The drawing area shows the whole drawing of the current case, and a peek at one edge. The peek is about a fifteenth of the drawing area's width. ST-1 to ST-3 say which edge. Replaced by display-box.md BOX-16.
- *(removing)* **DRAW-2** A peek has a chevron in its middle, pointing the way the peek goes: right on the right edge, left on the left edge. Replaced by display-box.md BOX-17.
- *(removing)* **DRAW-3** The arrow at a middle case is a strip at the left edge of the drawing area, the size of a peek, with a chevron in its middle pointing left. It lies over the current case's own drawing, so no line parts it from the rest of the drawing, and nothing is behind the chevron but the drawing. Replaced by display-box.md BOX-18.
- *(removing)* **DRAW-4** Pointing at a peek, or at the arrow at a middle case (DRAW-3), replaced by display-box.md BOX-19:
  - *(removing)* **DRAW-4-1** desktop: the whole strip darkens a little;
  - *(removing)* **DRAW-4-2** phone: nothing changes.

### Text

- *(removing)* **TXT-5** A card's text is its current case's: the title and the description change with the case (MO-1). Replaced by display-box.md BOX-12.
- **TXT-6** No case has a detail page yet, so View more on every card shows the Coming soon banner (display-box.md BOX-8).

## Motion

- *(removing)* **MO-1** When a section card changes case, its drawing area scrolls smoothly to the new drawing. Its text fades out while the new text fades in, over about 0.25 seconds. Once both have ended, the card is as it is at rest, at the same height (CARD-5). Replaced by display-box.md BOX-21.
  - *(removing)* **MO-1-1** Reduced motion: the drawing and the text change at once.
- *(removing)* **MO-2** An arrow that can no longer be used fades out over about 0.2 seconds, and can't be pressed once it's gone: the arrow on the left when the card reaches its first case, and the chevron on the right when it reaches its last. It fades in the same way when it can be used again. Replaced by display-box.md BOX-22.
  - *(removing)* **MO-2-1** Reduced motion: it goes and comes back at once.
- *(removing)* **MO-3** A peek, or the arrow at a middle case, darkens (DRAW-4) over about 0.2 seconds. Replaced by display-box.md BOX-23.
  - *(removing)* **MO-3-1** Reduced motion: at once.
- **MO-6** When the window's width crosses 1440 px, such as a browser window dragged narrower, the cards change between two and one to a row (SEC-5) at once, with no motion.
- **MO-5** When the Replay button shows (DEMO-6), it fades in over about 0.2 seconds. It lies over the demo video, so nothing around it moves.
  - **MO-5-1** Reduced motion: it shows at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| *(removing)* A1 | Go to the case that peeks | click a peek on a section card | the card shows that case (MO-1), and its position changes (SEAL-2). Replaced by display-box.md A4 |
| *(removing)* A2 | Go back a case | click the arrow on the left of a section card, at a middle case | the card shows the previous case, as in A1. Replaced by display-box.md A5 |
| *(removing)* A3 | Change case by swiping | swipe sideways on a card's drawing area, with a finger or on a trackpad | a swipe to the left shows the next case, and one to the right the previous case, as in A1. Replaced by display-box.md A6 |
| *(removing)* A4 | Change case from the keyboard | press the left or the right arrow key while a card's drawing area has keyboard focus | the card shows the previous or the next case, as in A1. Replaced by display-box.md A7 |
| *(removing)* A6 | See that a peek or the arrow can be pressed | point at a peek, or at the arrow at a middle case, on desktop | the whole strip darkens a little (DRAW-4, MO-3). Replaced by display-box.md A8 |
| A8 | Open a case: display-box.md A1, which isn't built for the product section yet. Until a case has its own detail page, View more shows the Coming soon banner instead (display-box.md A2, TXT-6). | | |
| A9 | Watch the demo | scroll the demo video into the window | the first time half of it is in the window, it plays from the start (DEMO-4). Scrolling it out pauses it, and scrolling it back goes on (DEMO-5) |
| A10 | Watch the demo again | click the Replay button, once the demo video has ended | the Replay button goes, and the video plays again from the start. When it ends, the Replay button shows again (DEMO-6) |
| A11 | Start the demo when the system asks for reduced motion | click the Play button | the Play button goes, and the video plays from the start. When it ends, the Replay button shows (DEMO-6) |

## Rules

- *(removing)* **R2** A section card moves one case at a time. A swipe always stops on one case, never between two. Left open on purpose: on desktop, one long swipe on a trackpad can carry a card past its middle case. Replaced by display-box.md R2.
- *(removing)* **R3** A card doesn't wrap around: going back from the first case, or forward from the last, does nothing. Replaced by display-box.md R3.
- *(removing)* **R4** Each card moves on its own: changing one card's case leaves the other three where they were. Replaced by display-box.md R4.
- *(pending)* **R6** A card holds at most three cases. A card with one case shows it as display-box.md BOX-13 says.
- *(removing)* **R5** A card holds at most three cases. Left open on purpose: a card with only one case. Replaced by R6.

## Journeys

- *(pending)* **J5 Looking through the cases - desktop**, with three cases in every card:
  - *(pending)* **J5-1** open the home page and scroll to Mars Workbench: every card shows its first case, **1 / 3** (display-box.md BOX-14)
  - *(pending)* **J5-2** click the peek on the Design card twice (display-box.md A4): it shows its third case, **3 / 3**, and the second case's drawing peeks in on the left (display-box.md BOX-14-3)
  - *(pending)* **J5-3** click that peek on the left (display-box.md A4): the Design card shows its second case, **2 / 3** (display-box.md BOX-14-2)
  - *(pending)* **J5-4** put keyboard focus on the Engineering card's drawing area and press the right arrow key (display-box.md A7): the Engineering card shows **2 / 3**, and the Design card is still at **2 / 3** (display-box.md R4)
  - *(pending)* **J5-5** click View more on the Engineering card (A8): the Coming soon banner shows (TXT-6)
- *(pending)* **J6 Looking through the cases - mobile**: J5 on a phone, with the same steps, except:
  - *(pending)* **J6-1** press the right arrow key: on a phone, swipe the Engineering card's drawing area to the left instead (display-box.md A6)
- *(removing)* **J1 Looking through the cases - desktop**, with three cases in every card. Replaced by J5:
  - *(removing)* **J1-1** open the home page and scroll to Mars Workbench: every card shows its first case, **1 / 3** (ST-1)
  - *(removing)* **J1-2** click the peek on the Design card twice (A1): it shows its third case, **3 / 3**, and the second case's drawing peeks in on the left (ST-3)
  - *(removing)* **J1-3** click that peek on the left (A1): the Design card shows its second case, **2 / 3** (ST-2)
  - *(removing)* **J1-4** put keyboard focus on the Engineering card's drawing area and press the right arrow key (A4): the Engineering card shows **2 / 3**, and the Design card is still at **2 / 3** (R4)
  - *(removing)* **J1-5** click View more on the Engineering card (A8): the Coming soon banner shows (TXT-6)
- *(removing)* **J2 Looking through the cases - mobile**: J1 on a phone, with the same steps, except (replaced by J6):
  - *(removing)* **J2-1** press the right arrow key: on a phone, swipe the Engineering card's drawing area to the left instead (A3)
- **J3 Watching the demo - desktop**:
  - **J3-1** open the home page and scroll to Mars Workbench, until the demo video is in the window (A9): the desktop version plays from the start
  - **J3-2** scroll on down to the section cards, until less than half of the video is in the window: it pauses (A9)
  - **J3-3** scroll back up to it (A9): it goes on from where it paused
  - **J3-4** let it play to the end: it stays on its last picture, and the Replay button shows (DEMO-6)
  - **J3-5** click Replay (A10): the video plays again from the start
- **J4 Watching the demo - mobile**: J3 on a phone, with the same steps, except:
  - **J4-1** the mobile version plays instead of the desktop one (DEMO-1)
