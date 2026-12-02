# Product section (/v1#workbench)

## Context

- Product section: the second section of the home page, titled **Mars Workbench**. Its link in the header reads **Product**. The page around it, with its header, its rail on the right, its sheet, fireworks and themes, is in [home.md](./home.md).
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
- Section card: a display box ([common/display-box.md](./common/display-box.md)), with what a plain box doesn't have: a carousel of cases, and the position at the right end of its seal strip.
- Drawing area: the box's picture on a section card, which shows the current case's drawing.
- Case: one thing a section card tells about. It has a drawing, a title and a description. A drawing is a concept illustration, never a screenshot. Each card holds three cases for now, and their titles, descriptions and drawings are placeholders until the owner writes each one.
- Carousel: how a card shows its cases: one at a time, moving one case forward or back.
- Peek: a narrow strip of the next or the previous case's drawing, at one edge of the drawing area. It is also the button that goes to that case.
- Position: which case a card shows, written as the case's number and how many the card holds, such as **1 / 3**.
- View more: the link to a case's detail page ([display-box.md](./common/display-box.md)).
- Detail page: a case's own page. It isn't designed yet (#14), so the Coming soon banner ([display-box.md](./common/display-box.md)) stands in for it.

## States

- **ST-1** When the page opens, every section card shows its first case. At the first case, the next case's drawing peeks in on the right of the drawing area, and nothing is on the left.
- **ST-2** At a middle case, the next case's drawing peeks in on the right, and an arrow is on the left (DRAW-3).
- **ST-3** At the last case, the previous case's drawing peeks in on the left, and nothing is on the right.

## Section

- *(removing)* **SEC-1** The section shows, from top to bottom: its title, the tagline, the demo's placeholder and the four section cards. Replaced by SEC-4.
- *(pending)* **SEC-4** The section shows, from top to bottom: its title, the tagline, the demo video, its caption and the four section cards.
- *(removing)* **SEC-2** Replaced by DEMO-1. The demo's placeholder is a frame with a dashed edge, and reads **Demo**:
  - desktop: the frame is wider than it is tall;
  - phone: the frame is taller than it is wide.
- **SEC-3** The cards sit one to a row, in the order **Design**, **Engineering**, **Product**, **Future**, on desktop and on a phone alike.

## Demo

- *(pending)* **DEMO-1** The demo video is as wide as the section's content. Which version shows:
  - desktop: the desktop version, wider than it is tall;
  - phone: the mobile version, taller than it is wide.
- *(pending)* **DEMO-2** The demo video has no sound and no controls of its own, such as a play bar or a full-screen button. It plays inside the page, on a phone too, never full screen.
- *(pending)* **DEMO-3** Until the demo video starts, it shows its poster.
- *(pending)* **DEMO-4** The first time at least half of the demo video is in the window, it starts playing from the beginning.
- *(pending)* **DEMO-5** While the demo video plays, it pauses when less than half of it is in the window. When half of it is back in the window, it goes on from where it paused.
  - Reduced motion: the same, once the Play button has been pressed (A11).
- *(pending)* **DEMO-6** The demo video plays once and doesn't loop. When it ends, it stays on its last picture, and the Replay button shows in its middle.
- *(pending)* **DEMO-7** When the system asks for reduced motion, the demo video doesn't start by itself (DEMO-4). It shows its poster with the Play button in its middle until the Play button is pressed (A11), unless it can't be loaded (DEMO-8).
- *(pending)* **DEMO-8** When the demo video can't be loaded, it keeps showing its poster, with no button.
- *(pending)* **DEMO-9** Changing the theme leaves the demo video as it is: it looks the same in both themes, and it doesn't stop or start.
- *(pending)* **DEMO-10** When the window changes between the desktop and the phone layout while the page is open, such as a tablet turned on its side, the other version takes the demo video's place (DEMO-1). It starts over as it does when the page opens: it shows its poster until it starts (DEMO-3, DEMO-4).

### Caption

- *(pending)* **CAP-1** The caption reads **\*Product demo with real data, the Claude chat is translated into English and trimmed for speed**, with no line break of its own:
  - desktop: on one line;
  - phone: it wraps onto more lines wherever it runs out of room.

## Section card

- *(removing)* **CARD-1** Replaced by display-box.md BOX-1. A card has three parts, from top to bottom: the seal strip, the drawing area and the text.
- *(removing)* **CARD-2** Replaced by display-box.md BOX-2 and CARD-4. A card looks the same when you point at it or press it. Only its peek or its arrow (DRAW-4) and View more (TXT-4) change.
- *(pending)* **CARD-4** Apart from View more (display-box.md BOX-7), the only parts of a card that change when you point at them are its peek and its arrow (DRAW-4).
- **CARD-3** A card is the same height whichever case it shows: the height that the case with the tallest text needs.

### Seal strip

- *(removing)* **SEAL-1** Replaced by display-box.md BOX-3. The left of the seal strip shows a red dot, then the card's name. The strip itself has no red background.
- **SEAL-2** The right end of the seal strip shows the position. It changes with the case.

### Drawing area

- **DRAW-1** The drawing area shows the whole drawing of the current case, and a peek at one edge. The peek is about a fifteenth of the drawing area's width. ST-1 to ST-3 say which edge.
- **DRAW-2** A peek has a chevron in its middle, pointing the way the peek goes: right on the right edge, left on the left edge.
- **DRAW-3** The arrow at a middle case is a strip at the left edge of the drawing area, the size of a peek, with a chevron in its middle pointing left. It lies over the current case's own drawing, so no line parts it from the rest of the drawing, and nothing is behind the chevron but the drawing.
- **DRAW-4** Pointing at a peek, or at the arrow at a middle case (DRAW-3):
  - desktop: the whole strip darkens a little;
  - phone: nothing changes.

### Text

- *(removing)* **TXT-1** Replaced by display-box.md BOX-4 and TXT-5. The text is the current case's: its title on the left, **View more** at the right end of the same line, and its description below.
- *(removing)* **TXT-2** Replaced by display-box.md BOX-5. A description can be any length. It shows on at most two lines, and a longer one is cut there with an ellipsis.
- *(removing)* **TXT-3** Replaced by display-box.md BOX-6. View more is small red text followed by an arrow, **→**. It looks the same as the read-more link in the Work section (#12).
- *(removing)* **TXT-4** Replaced by display-box.md BOX-7. Pointing at View more:
  - desktop: it gets an underline;
  - phone: nothing changes.
- *(pending)* **TXT-5** A card's text is its current case's: the title and the description change with the case (MO-1).
- *(pending)* **TXT-6** No case has a detail page yet, so View more on every card shows the Coming soon banner (display-box.md BOX-8).

## Coming soon banner

- *(removing)* **BAN-1** Replaced by display-box.md BOX-9. The banner reads **Coming soon**. It shows below the home page's header, in the middle of the window's width, and goes by itself after about 1.3 seconds.
- *(removing)* **BAN-2** Replaced by display-box.md BOX-10. Only one banner shows at a time. Pressing View more while the banner shows starts its time (BAN-1) again.

## Motion

- **MO-1** When a section card changes case, its drawing area scrolls smoothly to the new drawing. Its text fades out while the new text fades in, over about 0.25 seconds. Once both have ended, the card is as it is at rest, at the same height (CARD-3).
  - Reduced motion: the drawing and the text change at once.
- **MO-2** An arrow that can no longer be used fades out over about 0.2 seconds, and can't be pressed once it's gone: the arrow on the left when the card reaches its first case, and the chevron on the right when it reaches its last. It fades in the same way when it can be used again.
  - Reduced motion: it goes and comes back at once.
- **MO-3** A peek, or the arrow at a middle case, darkens (DRAW-4) over about 0.2 seconds.
  - Reduced motion: at once.
- *(removing)* **MO-4** Replaced by display-box.md BOX-11. When View more is pressed (A5), the Coming soon banner (BAN-1) fades in over about 0.2 seconds. It fades out when its time is up.
  - Reduced motion: it shows and goes at once.
- *(pending)* **MO-5** When the Replay button shows (DEMO-6), it fades in over about 0.2 seconds. It lies over the demo video, so nothing around it moves.
  - Reduced motion: it shows at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Go to the case that peeks | click a peek on a section card | the card shows that case (MO-1), and its position changes (SEAL-2) |
| A2 | Go back a case | click the arrow on the left of a section card, at a middle case | the card shows the previous case, as in A1 |
| A3 | Change case by swiping | swipe sideways on a card's drawing area, with a finger or on a trackpad | a swipe to the left shows the next case, and one to the right the previous case, as in A1 |
| A4 | Change case from the keyboard | press the left or the right arrow key while a card's drawing area has keyboard focus | the card shows the previous or the next case, as in A1 |
| *(removing)* A5 | Open a case | click View more on a section card | Replaced by A8. The case's detail page opens. Until the detail pages exist, the Coming soon banner shows instead (BAN-1, MO-4) |
| A6 | See that a peek or the arrow can be pressed | point at a peek, or at the arrow at a middle case, on desktop | the whole strip darkens a little (DRAW-4, MO-3) |
| *(pending)* A8 | Open a case: display-box.md A1, which isn't built for the product section yet. Until a case has its own detail page, View more shows the Coming soon banner instead (display-box.md A2, TXT-6). | | |
| *(removing)* A7 | See that View more can be pressed | point at View more, on desktop | Replaced by display-box.md A3. It gets an underline (TXT-4) |
| *(pending)* A9 | Watch the demo | scroll the demo video into the window | the first time half of it is in the window, it plays from the start (DEMO-4). Scrolling it out pauses it, and scrolling it back goes on (DEMO-5) |
| *(pending)* A10 | Watch the demo again | click the Replay button, once the demo video has ended | the Replay button goes, and the video plays again from the start. When it ends, the Replay button shows again (DEMO-6) |
| *(pending)* A11 | Start the demo when the system asks for reduced motion | click the Play button | the Play button goes, and the video plays from the start. When it ends, the Replay button shows (DEMO-6) |

## Rules

- *(removing)* **R1** Replaced by display-box.md R1. Only View more opens a case. Clicking the current case's drawing, title or description does nothing.
- **R2** A section card moves one case at a time. A swipe always stops on one case, never between two. Left open on purpose: on desktop, one long swipe on a trackpad can carry a card past its middle case.
- **R3** A card doesn't wrap around: going back from the first case, or forward from the last, does nothing.
- **R4** Each card moves on its own: changing one card's case leaves the other three where they were.
- **R5** A card holds at most three cases. Left open on purpose: a card with only one case.

## Journeys

- **J1 Looking through the cases - desktop**, with three cases in every card:
  - open the home page and scroll to Mars Workbench: every card shows its first case, **1 / 3** (ST-1)
  - click the peek on the Design card twice (A1): it shows its third case, **3 / 3**, and the second case's drawing peeks in on the left (ST-3)
  - click that peek on the left (A1): the Design card shows its second case, **2 / 3** (ST-2)
  - put keyboard focus on the Engineering card's drawing area and press the right arrow key (A4): the Engineering card shows **2 / 3**, and the Design card is still at **2 / 3** (R4)
  - click View more on the Engineering card (A8): the Coming soon banner shows (TXT-6)
- **J2 Looking through the cases - mobile**: J1 on a phone, with the same steps, except:
  - press the right arrow key: on a phone, swipe the Engineering card's drawing area to the left instead (A3)
- *(pending)* **J3 Watching the demo - desktop**:
  - open the home page and scroll to Mars Workbench, until the demo video is in the window (A9): the desktop version plays from the start
  - scroll on down to the section cards, until less than half of the video is in the window: it pauses (A9)
  - scroll back up to it (A9): it goes on from where it paused
  - let it play to the end: it stays on its last picture, and the Replay button shows (DEMO-6)
  - click Replay (A10): the video plays again from the start
- *(pending)* **J4 Watching the demo - mobile**: J3 on a phone, with the same steps, except:
  - the mobile version plays instead of the desktop one (DEMO-1)
