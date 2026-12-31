# Building site

## Context

- Building site: a small moving scene of builders at work, which stands in for something on the site that isn't written yet. What it shows is checked by eye; this spec says how it behaves (`.claude/rules/common/specs.md › Displayed objects`).
- Pages that show it: the detail pages whose article isn't written yet (`design/specs/details-page.md › PG-6`). A page's spec says where the building site sits.

## Motion

- **MO-1** Unless the reader has paused it (A1), the building site plays while any part of it is in the window. When all of it is out of the window, it pauses, and when some of it is back it goes on from where it paused.
- **MO-2** While the reader is in another window or app, the building site pauses. When they come back it goes on from where it paused, unless the reader had paused it (A1).
- **MO-3** It plays over and over.
- **MO-4** Changing the theme doesn't stop it or start it over.
- **MO-5** When the system asks for reduced motion, the building site stands still, and clicking it does nothing.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Pause the building site | click it while it plays | it pauses where it is, and stays paused until it is clicked again (A2), even when it is scrolled out of the window and back |
| A2 | Play it again | click it once paused (A1) | it goes on from where it paused |
