# Lake sunset drawing (/details/mars-portfolio)

## Context

- Lake sunset drawing: a figure in the Mars Portfolio case's article (`design/specs/details-page.md › Figures`). What it shows is checked by eye; this spec says how it plays (`.claude/rules/common/specs.md › Displayed objects`). The drawing shows a sun going down over a lake, with a small house on the shore.

## Motion

- **MO-1** The drawing plays while at least half of it is in the window, starting from its beginning the first time; until then it waits on its beginning. When less than half of it is in the window, it pauses, and when half is back it goes on from where it paused.
- **MO-2** While the reader is in another window or app, the drawing pauses, and when they come back it goes on from where it paused.
- **MO-3** It plays over and over: each time round lasts about 28 seconds, then it starts over from its beginning.
- **MO-4** Changing the theme while it plays doesn't stop it or start it over.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Watch the drawing | scroll to it in the article | it plays over and over while half of it is in the window, and pauses while it isn't (MO-1, MO-3) |

## Journeys

- **J1 Watching the drawing - desktop**:
  - **J1-1** open the Mars Portfolio case's page and scroll until the drawing is in the window (A1): it plays (MO-1)
  - **J1-2** scroll away and back: it pauses, then goes on from where it paused (MO-1)
- **J2 Watching the drawing - mobile**: J1 on a phone, with the same steps.
