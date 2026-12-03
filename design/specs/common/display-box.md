# Display box

## Context

- Display box: the same kind of box that several sections of the home page show, each box telling about one thing, such as a case. The sections that show it: Mars Workbench, whose section cards are display boxes ([product-section.md](../product-section.md)), Projects, whose projects are ([projects-section.md](../projects-section.md)), and Work, whose cases are ([work-section.md](../work-section.md)). A section's spec says what it puts in its boxes, how many there are, how they are laid out, and what it adds to them; this spec says what every display box is.
- Box - parts, from top to bottom:
  - Seal strip: the strip across the top of the box, with the box's name. It isn't the seal in the header.
  - Picture: the middle of the box, where the section puts a drawing.
  - Text: a title, View more and a description.
- View more: the link to the thing's own page.
- Coming soon banner: a small banner that shows for a moment when a link is pressed and the page it leads to isn't there yet, such as View more on a box whose thing has no page of its own. A section may use it for a link of its own, such as View all in Projects ([projects-section.md](../projects-section.md)).

## Box

- **BOX-1** A display box has three parts, from top to bottom: the seal strip, the picture and the text.
- **BOX-2** A box looks the same when you point at it or press it. Only View more (BOX-7), and what a section adds to the picture, change.

### Seal strip

- **BOX-3** The left of the seal strip shows a red dot, then the box's name. The strip itself has no red background. A section may show something at the strip's right end.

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

- **BOX-11** When the Coming soon banner shows (BOX-8), it fades in over about 0.2 seconds. It fades out when its time is up. Nothing on the page moves aside for it, and once it has gone the page is as it was.
  - **BOX-11-1** Reduced motion: it shows and goes at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Open the thing a box tells about | click View more on a box whose thing has a page of its own | that page opens (BOX-8) |
| A2 | Find that the page isn't there yet | click View more on a box whose thing has no page of its own yet | the Coming soon banner shows, and the page stays where it is (BOX-8, BOX-9) |
| A3 | See that View more can be pressed | point at View more, on desktop | it gets an underline (BOX-7) |

## Rules

- **R1** View more is the box's only way in. Clicking the seal strip, the picture, the title or the description does nothing, apart from what a section adds to the picture.

## Journeys

A display box isn't a page of its own: the journeys that use it are in the specs of the sections that show it.
