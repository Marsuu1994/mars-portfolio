# Ideas Library drawing (/#projects)

## Context

- Ideas Library drawing: the picture in the Ideas Library box, in Projects (`design/specs/projects-section.md`). What it shows is checked by eye; this spec says how it plays (`design/specs/README.md › Displayed objects`). The drawing tells how a passing idea is caught, filed and found again:
  - the idea folds into a paper plane and lands in the inbox;
  - Claude files it on the bookcase;
  - when Mars searches for it, it is pulled out and comes back.
- Detail pages: the drawing also shows on its case's detail page and in more from on the other projects' pages (`design/specs/details-page.md`). It plays there as it does in its section.

## Motion

- **MO-1** The drawing plays while at least half of it is in the window, starting from its beginning the first time; until then it waits on its beginning. When less than half of it is in the window, it pauses, and when half is back it goes on from where it paused. Changing the theme while it plays doesn't stop it or start it over.
- **MO-6** While the reader is in another window or app, the drawing pauses, and when they come back it goes on from where it paused.
- **MO-3** It plays over and over: each time round lasts about 14 seconds, then it starts over from its beginning.
- **MO-5** When the system asks for reduced motion, the drawing doesn't move.
- **MO-7** It moves smoothly, at the screen's own rate: 60 frames a second on a common screen, more on a faster one. It stays as smooth while the page is busy with other work, such as the fireworks.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Watch the drawing | scroll the Ideas Library box's picture into the window | it plays over and over while half of it is in the window, and pauses while it isn't (MO-1, MO-3) |

## Journeys

- **J1 Watching the drawing - desktop**:
  - **J1-1** scroll to Projects until the Ideas Library box's picture is in the window (A1): it plays (MO-1)
  - **J1-2** scroll away and back: it pauses, then goes on from where it paused (MO-1)
- **J2 Watching the drawing - mobile**: J1 on a phone, with the same steps.
