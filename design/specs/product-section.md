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
- Case (display-box.md): each card holds three for now. A case's title, description and drawing are the owner's to write; until a case is written, it shows a placeholder for each.
- View more: the link to a case's detail page ([display-box.md](./common/display-box.md)).
- Detail page: a case's own page. It isn't designed yet (#14), so the Coming soon banner ([display-box.md](./common/display-box.md)) stands in for it.
- Spec-Bound Autonomy drawing: the drawing of the Engineering card's first case. It shows how a change goes from the spec to prod, and it is the only drawing in the section that moves. Its parts:
  - Stele: the stone under my figure that I write the spec on. Its title is **SPEC**, and it lists four spec items, **ID-1** to **ID-4**.
  - Harness: the dashed box with Claude in it, where the build is made from the spec.
  - Gates: four boxes in a column, one for each kind of test. Each gate checks one spec item, and has a lock at its right end, which is either shut or open.
  - Join: the **&** where the gates' four lines meet again.
  - PROD: the Mars Workbench app at the right end, where the build ships.
  - REDO: the red dashed line from the join back to the harness, along the bottom of the drawing.
  - Signals: small dots that run along the lines while the drawing plays. An ink one carries the spec from the stele into the harness, and red ones, each with a soft red glow, carry the build from the harness through the gates.
- Round: one go of the build from the harness through the four gates. The drawing plays two.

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

- **CARD-6** A card is the same height whichever case it shows:
  - **CARD-6-1** wide desktop: the two cards in a row are the same height, the height that the case with the tallest text in either card needs, which can be taller than display-box.md BOX-24 alone makes it;
  - **CARD-6-2** desktop and phone: the height display-box.md BOX-24 gives it.

### Text

- **TXT-6** No case has a detail page yet, so View more on every card shows the Coming soon banner (display-box.md BOX-8).

### Spec-Bound Autonomy drawing

- *(pending)* **SBA-1** The drawing shows, from left to right: my figure with the stele below it, the harness, the four gates in a column, the join and PROD. The harness, the join and PROD sit on one level line, and the harness sits halfway between the stele and the gates. Every line in the drawing is whole, in every frame: a failure shows only by a lock and a cross (SBA-7), never by a cut line.
- *(pending)* **SBA-2** The stele's title, **SPEC**, is the largest and boldest word in the drawing. Under it, from top to bottom:
  - *(pending)* **SBA-2-1** **ID-1**, reading "Tap a card to mark it done";
  - *(pending)* **SBA-2-2** **ID-2**, reading "A done card flies into today’s ring";
  - *(pending)* **SBA-2-3** **ID-3** and **ID-4**, each with only lines standing in for its text.
- *(pending)* **SBA-3** Each gate names its kind of test and the spec item it checks, from top to bottom **UNIT ID-1**, **COMP ID-2**, **INT ID-3** and **E2E ID-4**, with its lock at its right end. Each gate sits in the middle of its line, between the fork from the harness and the join.
- *(pending)* **SBA-4** **REDO** is written in bold red on the way back from the join to the harness.
- *(pending)* **SBA-7** A gate that fails shows its lock shut and red, with a red cross beside it.
- *(pending)* **SBA-5** Before the drawing plays (MO-7), it shows its first frame: all four locks shut, no signal, no red cross and no red lock.
- *(pending)* **SBA-6** When the system asks for reduced motion, the drawing shows the moment the first round fails, and nothing more: the locks of UNIT, COMP and E2E open, the lock of INT shut and red with its red cross (SBA-7), and no signal.

## Motion

- **MO-6** When the window's width crosses 1440 px, such as a browser window dragged narrower, the cards change between two and one to a row (SEC-5) at once, with no motion.
- **MO-5** When the Replay button shows (DEMO-6), it fades in over about 0.2 seconds. It lies over the demo video, so nothing around it moves.
  - **MO-5-1** Reduced motion: it shows at once.

### Spec-Bound Autonomy drawing

- *(pending)* **MO-7** The first time at least half of the Spec-Bound Autonomy drawing is in the window, it starts playing from its first frame (SBA-5).
- *(pending)* **MO-8** It plays two rounds, about 14 seconds in all. All the red signals move at the same pace:
  - *(pending)* **MO-8-1** the ink signal carries the spec from the stele into the harness, and Claude works on it for about a second;
  - *(pending)* **MO-8-2** first round: four red signals leave the harness together, and each goes into its gate, the nearest gates first. UNIT, COMP and E2E pass: each one's lock opens as its signal leaves the gate, and the signal runs on to the join. INT fails: its lock stays shut and turns red, its red cross flashes twice and stays, and its signal stays in the gate;
  - *(pending)* **MO-8-3** the join shows a red ring, a red signal goes back along REDO into the harness, and the three open locks shut. The red cross and the red lock go, and Claude works on the build again;
  - *(pending)* **MO-8-4** second round: four red signals go out again and all four pass, each lock opening as its signal leaves the gate. The build ships into PROD, which shows a red ring for about a second.
- *(pending)* **MO-9** A lock changes between shut and open at once, with no motion in between.
- *(pending)* **MO-10** The drawing plays once and doesn't loop. At its end it stays on the shipped frame: all four locks open, the build gone into PROD, no red cross and no signal on the lines. It doesn't play again while the page stays open.
- *(pending)* **MO-11** While the drawing plays, it pauses when less than half of it is in the window, and goes on from where it paused when half of it is back. It is out of the window when:
  - *(pending)* **MO-11-1** the page is scrolled until less than half of it shows;
  - *(pending)* **MO-11-2** the Engineering card shows another of its cases (display-box.md A4).
- *(pending)* **MO-12** The drawing plays the same on desktop and on a phone, and in both themes. Changing the theme while it plays doesn't stop it or start it over.
- *(pending)* **MO-13** When the system asks for reduced motion, the drawing doesn't play, and shows its still frame (SBA-6) the whole time.
- *(pending)* **MO-14** No other drawing in the section moves: the drawings of the Design, Product and Future cards, and of the Engineering card's other cases, stay still.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A8 | Open a case: display-box.md A1, which isn't built for the product section yet. Until a case has its own detail page, View more shows the Coming soon banner instead (display-box.md A2, TXT-6). | | |
| A9 | Watch the demo | scroll the demo video into the window | the first time half of it is in the window, it plays from the start (DEMO-4). Scrolling it out pauses it, and scrolling it back goes on (DEMO-5) |
| A10 | Watch the demo again | click the Replay button, once the demo video has ended | the Replay button goes, and the video plays again from the start. When it ends, the Replay button shows again (DEMO-6) |
| A11 | Start the demo when the system asks for reduced motion | click the Play button | the Play button goes, and the video plays from the start. When it ends, the Replay button shows (DEMO-6) |
| *(pending)* A12 | Watch the Engineering drawing play | scroll the Engineering card's first drawing into the window | the first time half of it is in the window, it plays its two rounds once and stops on the shipped frame (MO-7, MO-10). Scrolling it out pauses it, and scrolling it back goes on (MO-11) |

## Rules

- **R6** A card holds at most three cases. A card with one case shows it as display-box.md BOX-13 says.

## Journeys

- **J5 Looking through the cases - desktop**, with three cases in every card:
  - **J5-1** open the home page and scroll to Mars Workbench: every card shows its first case, **1 / 3** (display-box.md BOX-14)
  - **J5-2** click the peek on the Design card twice (display-box.md A4): it shows its third case, **3 / 3**, and the second case's drawing peeks in on the left (display-box.md BOX-14-3)
  - **J5-3** click that peek on the left (display-box.md A4): the Design card shows its second case, **2 / 3** (display-box.md BOX-14-2)
  - **J5-4** put keyboard focus on the Engineering card's drawing area and press the right arrow key (display-box.md A7): the Engineering card shows **2 / 3**, and the Design card is still at **2 / 3** (display-box.md R4)
  - **J5-5** click View more on the Engineering card (A8): the Coming soon banner shows (TXT-6)
- **J6 Looking through the cases - mobile**: J5 on a phone, with the same steps, except:
  - **J6-1** press the right arrow key: on a phone, swipe the Engineering card's drawing area to the left instead (display-box.md A6)
- **J3 Watching the demo - desktop**:
  - **J3-1** open the home page and scroll to Mars Workbench, until the demo video is in the window (A9): the desktop version plays from the start
  - **J3-2** scroll on down to the section cards, until less than half of the video is in the window: it pauses (A9)
  - **J3-3** scroll back up to it (A9): it goes on from where it paused
  - **J3-4** let it play to the end: it stays on its last picture, and the Replay button shows (DEMO-6)
  - **J3-5** click Replay (A10): the video plays again from the start
- **J4 Watching the demo - mobile**: J3 on a phone, with the same steps, except:
  - **J4-1** the mobile version plays instead of the desktop one (DEMO-1)
- *(pending)* **J7 Watching the Engineering drawing - desktop**:
  - *(pending)* **J7-1** open the home page and scroll to Mars Workbench, until the Engineering card's drawing is in the window (A12): it plays from its first frame, all four locks shut (SBA-5), and in the first round INT's lock stays shut and red while the other three open (MO-8-2)
  - *(pending)* **J7-2** scroll back up until less than half of the drawing is in the window: it pauses (MO-11-1)
  - *(pending)* **J7-3** scroll down to it again: it goes on from where it paused
  - *(pending)* **J7-4** let it play to the end: it stays on the shipped frame, all four locks open (MO-10)
- *(pending)* **J8 Watching the Engineering drawing - mobile**: J7 on a phone, with the same steps.
