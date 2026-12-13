# Spec-Bound Autonomy drawing (/v1#workbench)

## Context

- Spec-Bound Autonomy drawing: the drawing of the Engineering card's first case, in the product section ([product-section.md](./product-section.md)). It shows how a change goes from the spec to prod. Its parts:
  - Stele: the stone under the owner's figure that the owner writes the spec on.
  - Harness: the dashed box with Claude in it, where the build is made from the spec.
  - Gates: four boxes in a column, one for each kind of test, each checking one spec item.
  - Lock: what each gate has, in one of three states (SBA-3): not yet tested, passed or failed.
  - Join: the **&** where the gates' four lines meet again.
  - PROD: the Mars Workbench app at the right end, where the build ships.
  - REDO: the dashed line from the join back to the harness, along the bottom of the drawing, with its label.
  - Signals: small dots, each with a soft glow, that run along the lines while the drawing plays, all alike. One carries the spec from the stele into the harness, and the others carry the build from the harness through the gates.
- Round: one go of the build from the harness through the four gates.

## Drawing

- *(pending)* **SBA-1** The drawing shows, from left to right: the owner's figure with the stele below it, the harness, the four gates in a column, the join and PROD. The harness, the join and PROD sit on one level line, and the harness sits halfway between the stele and the gates. Every line in the drawing is whole, in every frame: a failure shows only by a lock and a cross (SBA-3), never by a cut line.
- *(pending)* **SBA-2** The drawing's words:
  - *(pending)* **SBA-2-1** the stele: its title **SPEC**, the largest and boldest word in the drawing; under it **ID-1**, reading "Tap a card to mark it done", **ID-2**, reading "A done card flies into today’s ring", and **ID-3** and **ID-4**, each with only lines standing in for its text;
  - *(pending)* **SBA-2-2** the gates, from top to bottom: **UNIT ID-1**, **COMP ID-2**, **INT ID-3** and **E2E ID-4**, each in the middle of its line with its lock at its right end;
  - *(pending)* **SBA-2-3** **REDO**, in bold, on the way back from the join to the harness;
  - *(pending)* **SBA-2-4** the other labels: **WRITE** by the owner's arrow to the stele, **HARNESS** over the harness, **TESTS** over the gates, **&** on the join and **PROD** over the app.
- *(pending)* **SBA-3** A gate's lock shows where its test stands:
  - *(pending)* **SBA-3-1** not yet tested: shut, in the drawing's ordinary colour;
  - *(pending)* **SBA-3-2** passed: open and green;
  - *(pending)* **SBA-3-3** failed: shut and red, with a red cross beside the gate.
- *(pending)* **SBA-4** REDO, its line and its label, is grey while the build isn't going back, and red only while it is (MO-2-3).

## Motion

- *(pending)* **MO-1** The drawing plays while at least half of it is in the window, over and over, starting from its beginning the first time: all four locks not yet tested (SBA-3-1) and REDO grey (SBA-4). When less than half of it is in the window, it pauses, and when half is back it goes on from where it paused. It is out of the window when:
  - *(pending)* **MO-1-1** the page is scrolled until less than half of it shows;
  - *(pending)* **MO-1-2** the Engineering card shows another of its cases (display-box.md A4).
- *(pending)* **MO-2** Each time round it plays two rounds, about 14 seconds in all. The signals that carry the build all move at the same pace, and a lock and REDO change from one state to the next at once, with no motion in between:
  - *(pending)* **MO-2-1** a signal carries the spec from the stele into the harness, and the harness's dashed box runs for about a second;
  - *(pending)* **MO-2-2** first round: four signals leave the harness together, and each goes into its gate, the nearest first, out of sight for about a second while it is tested. UNIT, COMP and E2E pass: each lock opens and turns green as its signal leaves (SBA-3-2), and the signal runs on to the join. INT fails: its lock stays shut and turns red, its cross flashes twice and stays (SBA-3-3), and its signal stays in the gate;
  - *(pending)* **MO-2-3** the join shows a red ring and REDO turns red, and a signal goes back along REDO into the harness. As it reaches the harness, the redo starts: REDO turns grey again, all four locks go back to not yet tested (SBA-3-1), and the red cross goes. The harness's dashed box runs again for about a second;
  - *(pending)* **MO-2-4** second round: all four pass, each lock opening and turning green as its signal leaves, and the build ships into PROD, which shows a green ring for about a second. Then the four locks go back to not yet tested together, and it starts over.
- *(pending)* **MO-3** It plays the same on desktop and on a phone, and in both themes. Changing the theme while it plays doesn't stop it or start it over.
- *(pending)* **MO-4** When the system asks for reduced motion, the drawing doesn't move. It shows the moment the first round fails and the build is sent back: the locks of UNIT, COMP and E2E open and green, the lock of INT shut and red with its red cross (SBA-3), REDO red, and no signal.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| *(pending)* A1 | Watch the drawing | scroll the Engineering card's first drawing into the window | it plays over and over while half of it is in the window, and pauses while it isn't (MO-1) |

## Journeys

- *(pending)* **J1 Watching the drawing - desktop**:
  - *(pending)* **J1-1** scroll to Mars Workbench until the Engineering card's drawing is in the window (A1): it plays, INT fails in the first round and the build ships in the second (MO-2)
  - *(pending)* **J1-2** scroll away and back: it pauses, then goes on from where it paused (MO-1-1)
- *(pending)* **J2 Watching the drawing - mobile**: J1 on a phone, with the same steps.
