# Display box

## Context

- Display box: the same kind of box that several sections of the home page show, each box telling about one thing or more, its cases. The sections that show it: Mars Workbench, whose section cards are display boxes ([product-section.md](../product-section.md)), Projects, whose projects are ([projects-section.md](../projects-section.md)), and Work, whose cases are ([work-section.md](../work-section.md)). A section's spec says what it puts in its boxes, how many there are, how they are laid out, and what it adds to them; this spec says what every display box is.
- Box - parts, from top to bottom:
  - Seal strip: the strip across the top of the box, with the box's name. It isn't the seal in the header.
  - Picture: the middle of the box, which shows the current case's drawing.
  - Text: the current case's title, View more and the current case's description.
- Case: one thing a box tells about. It has a drawing, a title and a description. A drawing is a concept illustration, never a screenshot. A box holds one case or more; its section's spec says how many.
- Current case: the case a box shows now. A box with one case always shows it.
- Carousel: how a box with more than one case shows them: one at a time, moving one case forward or back.
- Peek: a narrow strip of the next or the previous case's drawing, at one edge of the picture. It is also the button that goes to that case.
- Position: which case a box shows, written as the case's number and how many the box holds, such as **1 / 3**.
- View more: the link to the thing's own page.
- Coming soon banner: a small banner that shows for a moment when a link is pressed and the page it leads to isn't there yet, such as View more on a box whose thing has no page of its own. A section may use it for a link of its own, such as View all in Projects ([projects-section.md](../projects-section.md)).

## States

States of a box with more than one case. A box with one case has one state (BOX-13).

- *(pending)* **BOX-14** When the page opens, every box shows its first case. Which edges of the picture show something:
  - *(pending)* **BOX-14-1** at the first case: the next case's drawing peeks in on the right, and nothing is on the left;
  - *(pending)* **BOX-14-2** at a middle case: the next case's drawing peeks in on the right, and an arrow is on the left (BOX-18);
  - *(pending)* **BOX-14-3** at the last case: the previous case's drawing peeks in on the left, and nothing is on the right.

## Box

- **BOX-1** A display box has three parts, from top to bottom: the seal strip, the picture and the text.
- *(removing)* **BOX-2** A box looks the same when you point at it or press it. Only View more (BOX-7), and what a section adds to the picture, change. Replaced by BOX-20.
- *(pending)* **BOX-20** A box looks the same when you point at it or press it. Only View more changes (BOX-7), and in a box with more than one case its peek and its arrow (BOX-19).
- *(pending)* **BOX-12** The text is the current case's: the title and the description change with the case (BOX-21).
- *(pending)* **BOX-24** A box with more than one case is the same height whichever case it shows: the height that its case with the tallest text needs.

### Seal strip

- **BOX-3** The left of the seal strip shows a red dot, then the box's name. The strip itself has no red background. A section may show something at the strip's right end.
- *(pending)* **BOX-15** In a box with more than one case, the right end of the seal strip shows the position. It changes with the case.

### Picture

- *(pending)* **BOX-13** A box with one case shows its whole drawing across the picture, with no peek and no arrow, and no position on its seal strip (BOX-15).
- *(pending)* **BOX-16** In a box with more than one case, the picture shows the whole drawing of the current case, and a peek at one edge. The peek is about a fifteenth of the picture's width. BOX-14 says which edge.
- *(pending)* **BOX-17** A peek has a chevron in its middle, pointing the way the peek goes: right on the right edge, left on the left edge.
- *(pending)* **BOX-18** The arrow at a middle case is a strip at the left edge of the picture, the size of a peek, with a chevron in its middle pointing left. It lies over the current case's own drawing, so no line parts it from the rest of the drawing, and nothing is behind the chevron but the drawing.
- *(pending)* **BOX-19** Pointing at a peek, or at the arrow at a middle case (BOX-18):
  - *(pending)* **BOX-19-1** desktop: the whole strip darkens a little;
  - *(pending)* **BOX-19-2** phone: nothing changes.

### Text

- **BOX-4** The text shows its title on the left, **View more** at the right end of the same line, and its description below.
- **BOX-5** A description can be any length. It shows on at most two lines, and a longer one is cut there with an ellipsis.
- **BOX-6** View more is small red text followed by an arrow, **→**.
- **BOX-7** Pointing at View more:
  - **BOX-7-1** desktop: it gets an underline, at once, with no fade;
  - **BOX-7-2** phone: nothing changes.

### Where View more leads

- **BOX-8** Pressing View more does one of two things, and nothing else:
  - **BOX-8-1** when the thing has a page of its own: that page opens;
  - **BOX-8-2** when it doesn't have one yet: the Coming soon banner shows, and the page stays where it is.

## Coming soon banner

- **BOX-9** The banner reads **Coming soon**. It shows below the home page's header, in the middle of the window's width, and goes by itself after about 1.3 seconds.
- **BOX-10** Only one banner shows at a time. Pressing View more while the banner shows starts its time (BOX-9) again.

## Motion

- *(pending)* **BOX-21** When a box changes case, its picture scrolls smoothly to the new drawing. Its text fades out while the new text fades in, over about 0.25 seconds. Once both have ended, the box is as it is at rest, at the same height (BOX-24).
  - *(pending)* **BOX-21-1** Reduced motion: the drawing and the text change at once.
- *(pending)* **BOX-22** An arrow that can no longer be used fades out over about 0.2 seconds, and can't be pressed once it's gone: the arrow on the left when the box reaches its first case, and the chevron on the right when it reaches its last. It fades in the same way when it can be used again.
  - *(pending)* **BOX-22-1** Reduced motion: it goes and comes back at once.
- *(pending)* **BOX-23** A peek, or the arrow at a middle case, darkens (BOX-19) over about 0.2 seconds.
  - *(pending)* **BOX-23-1** Reduced motion: at once.
- **BOX-11** When the Coming soon banner shows (BOX-8), it fades in over about 0.2 seconds. It fades out when its time is up. Nothing on the page moves aside for it, and once it has gone the page is as it was.
  - **BOX-11-1** Reduced motion: it shows and goes at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Open the thing a box tells about | click View more on a box whose thing has a page of its own | that page opens (BOX-8) |
| A2 | Find that the page isn't there yet | click View more on a box whose thing has no page of its own yet | the Coming soon banner shows, and the page stays where it is (BOX-8, BOX-9) |
| A3 | See that View more can be pressed | point at View more, on desktop | it gets an underline (BOX-7) |
| *(pending)* A4 | Go to the case that peeks | click a peek on a box | the box shows that case (BOX-21), and its position changes (BOX-15) |
| *(pending)* A5 | Go back a case | click the arrow on the left of a box, at a middle case | the box shows the previous case, as in A4 |
| *(pending)* A6 | Change case by swiping | swipe sideways on a box's picture, with a finger or on a trackpad | a swipe to the left shows the next case, and one to the right the previous case, as in A4 |
| *(pending)* A7 | Change case from the keyboard | press the left or the right arrow key while a box's picture has keyboard focus | the box shows the previous or the next case, as in A4 |
| *(pending)* A8 | See that a peek or the arrow can be pressed | point at a peek, or at the arrow at a middle case, on desktop | the whole strip darkens a little (BOX-19, BOX-23) |

## Rules

- *(removing)* **R1** View more is the box's only way in. Clicking the seal strip, the picture, the title or the description does nothing, apart from what a section adds to the picture. Replaced by R5.
- *(pending)* **R5** View more is the box's only way in. Clicking the seal strip, the picture, the title or the description does nothing, apart from the peek and the arrow in a box with more than one case (A4, A5).
- *(pending)* **R2** A box moves one case at a time. A swipe always stops on one case, never between two. Left open on purpose: on desktop, one long swipe on a trackpad can carry a box past its middle case.
- *(pending)* **R3** A box doesn't wrap around: going back from the first case, or forward from the last, does nothing.
- *(pending)* **R4** Each box moves on its own: changing one box's case leaves the other boxes where they were.

## Journeys

A display box isn't a page of its own: the journeys that use it are in the specs of the sections that show it.
