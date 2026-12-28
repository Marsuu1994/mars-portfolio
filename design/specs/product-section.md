# Product section (/#workbench)

## Context

- Product section: the second section of the home page, titled **Mars Workbench**. Its link in the header reads **Product**. The page around it, with its header's section links and its rail on the right on desktop, is in `design/specs/home.md`; its header, sheet, fireworks and themes are in `design/specs/common/page-skeleton.md`.
- Section - parts, from top to bottom:
  - Title: **Mars Workbench**.
  - Tagline: one line under the title.
  - Demo (`mars-portfolio-archive#10`): the demo video, with its caption under it.
  - Section cards: four cards, **Design**, **Engineering**, **Product** and **Future**. They look and work the same, and differ only in what they hold.
- Demo video: a short video of Mars Workbench in use. The owner opens an empty board, plans the week with Claude in the Claude app, goes back to find the plan on the board, and uses it day to day. The video comes in two versions:
  - desktop version: a laptop and a phone side by side;
  - mobile version: the phone alone.
- The demo video is made in a repository of its own, which also decides what happens inside it. This spec only says how the section shows it and how it plays (`.claude/rules/common/specs.md › Displayed objects`).
- Poster: the picture the demo video shows before it plays. It is the moment the plan lands on the board, on every device in the video.
- Play button and Replay button: the two buttons that can show in the middle of the demo video. They read **Play** and **Replay**.
- Caption: a line of small text under the demo video, saying how the video was made.
- Section card: a display box (`design/specs/common/display-box.md`) holding up to three cases (R6). The case, the carousel, the peek and the position are the display box's terms.
- Case (`design/specs/common/display-box.md`): each card holds one for now. A case's title, description and drawing are the owner's to write.
- View more: the link to a case's detail page (`design/specs/common/display-box.md`).
- Detail page: a case's own page. It isn't designed yet (`mars-portfolio-archive#14`), so the Coming soon banner (`design/specs/common/display-box.md`) stands in for it.
- Spec-Bound Autonomy drawing: the drawing of the Engineering card's case, which moves. How it plays is in `design/specs/drawings/spec-bound-autonomy-drawing.md`.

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
- **DEMO-11** While the demo video plays, it pauses while the reader is in another window or app. When they come back, it goes on from where it paused.
- **DEMO-6** The demo video plays once and doesn't loop. When it ends, it stays on its last picture, and the Replay button shows in its middle.
- **DEMO-7** When the system asks for reduced motion, the demo video doesn't start by itself (DEMO-4). It shows its poster with the Play button in its middle until the Play button is pressed (A11), unless it can't be loaded (DEMO-8).
- **DEMO-8** When the demo video can't be loaded, it keeps showing its poster, with no button.
- **DEMO-9** Changing the theme leaves the demo video as it is: it doesn't stop or start.
- **DEMO-10** When the window changes between the desktop and the phone layout while the page is open, such as a tablet turned on its side, the other version takes the demo video's place (DEMO-1). It starts over as it does when the page opens: it shows its poster until it starts (DEMO-3, DEMO-4).

### Caption

- **CAP-1** The caption reads **\*Product demo with real data, the Claude chat is translated into English and trimmed for speed**, with no line break of its own:
  - **CAP-1-1** desktop: on one line;
  - **CAP-1-2** phone: it wraps onto more lines wherever it runs out of room.

## Section card

- **CARD-6** A card is the same height whichever case it shows:
  - **CARD-6-1** wide desktop: the two cards in a row are the same height, the height that the case with the tallest text in either card needs. That can be taller than `design/specs/common/display-box.md › BOX-24` alone makes it;
  - **CARD-6-2** desktop and phone: the height `design/specs/common/display-box.md › BOX-24` gives it.

- **CARD-7** The Spec-Bound Autonomy drawing is the only drawing in the section that moves (`design/specs/drawings/spec-bound-autonomy-drawing.md › MO-1`); every other case's drawing stays still.

### Text

- **TXT-6** No case has a detail page yet, so View more on every card shows the Coming soon banner (`design/specs/common/display-box.md › BOX-8`).

## Motion

- **MO-6** When the window's width crosses 1440 px, such as a browser window dragged narrower, the cards change between two and one to a row (SEC-5) at once, with no motion.
- **MO-5** When the Replay button shows (DEMO-6), it fades in over about 0.2 seconds. It lies over the demo video, so nothing around it moves.
  - **MO-5-1** Reduced motion: it shows at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A8 | Open a case: `design/specs/common/display-box.md › A1`, which isn't built for the product section yet. Until a case has its own detail page, View more shows the Coming soon banner instead (`design/specs/common/display-box.md › A2`, TXT-6). | | |
| A9 | Watch the demo | scroll the demo video into the window | the first time half of it is in the window, it plays from the start (DEMO-4). Scrolling it out pauses it, and scrolling it back goes on (DEMO-5) |
| A10 | Watch the demo again | click the Replay button, once the demo video has ended | the Replay button goes, and the video plays again from the start. When it ends, the Replay button shows again (DEMO-6) |
| A11 | Start the demo when the system asks for reduced motion | click the Play button | the Play button goes, and the video plays from the start. When it ends, the Replay button shows (DEMO-6) |

## Rules

- **R6** A card holds at most three cases. A card with one case shows it as `design/specs/common/display-box.md › BOX-13` says.

## Journeys

- **J5 Looking at the cases - desktop**:
  - **J5-1** open the home page and scroll to Mars Workbench: every card shows its one case, its whole drawing with no peek, arrow or position (R6)
  - **J5-2** click View more on the Engineering card (A8): the Coming soon banner shows (TXT-6)
- **J6 Looking at the cases - mobile**: J5 on a phone, with the same steps.
- **J3 Watching the demo - desktop**:
  - **J3-1** open the home page and scroll to Mars Workbench, until the demo video is in the window (A9): the desktop version plays from the start
  - **J3-2** scroll on down to the section cards, until less than half of the video is in the window: it pauses (A9)
  - **J3-3** scroll back up to it (A9): it goes on from where it paused
- **J4 Watching the demo - mobile**: J3 on a phone, with the same steps, except:
  - **J4-1** the mobile version plays instead of the desktop one (DEMO-1)
