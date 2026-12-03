# Work section (/v1#work)

## Context

- Work section: the fourth section of the home page, titled **Work**. Its link in the header reads **Work**. The page around it, with its header, its rail on the right on desktop, its sheet, fireworks and themes, is in [home.md](./home.md).
- Section - parts, from top to bottom:
  - Title: **Work**.
  - Tagline: one line under the title. It is a placeholder until the owner writes it.
  - Cases: three, each shown in a display box ([common/display-box.md](./common/display-box.md)), with a level arrow between two boxes on desktop and zoom lines between them on a phone.
- Case: one hard problem from Mars's work, at one level: an app, the systems behind it, and a platform. Each case's box has its name on the seal strip, its complexity figure as the picture, and a title and a description in its text, which are placeholders until the owner writes them.
- Complexity figure: a drawing of how complex a case's work was. It is a concept illustration, never a screenshot.
- Before and After: the two halves of the App and the Systems figures, how tangled things were before the work and what they became after it.
- Level arrow: on desktop, a thin red dashed arrow between two boxes, pointing to the next, bigger level.
- Zoom lines: on a phone, two thin red dashed lines between two boxes, running from the bottom corners of the upper box out to the top corners of the wider box below, as if a camera pulled back: they show that the next level is bigger.
- Case page: a case's own page. It isn't designed yet (#14).

## Section

- **SEC-1** The section shows, from top to bottom: its title, the tagline and the three cases' boxes.
- **SEC-2** The three boxes, from top to bottom, each with its name on its seal strip (display-box.md BOX-3):
  - **App - Jarvis**;
  - **Systems - Email V2 Migration**;
  - **Platform - Chase Commerce Center**.

  Nothing shows at the right end of a seal strip.
- *(removing)* **SEC-3** Each box is wider than the one above it, and all three line up on the left. The last box is as wide as the section's content.
  - desktop: the first box is about two thirds of that width, and the second about four fifths;
  - phone: the boxes differ less, the first about seven eighths of that width and the second a little more.

  Replaced by SEC-6.
- *(pending)* **SEC-6** Each box is wider than the one above it, and the last box is as wide as the section's content.
  - desktop: all three line up on the left; the first box is about two thirds of that width, and the second about four fifths;
  - phone: all three are centred; the first box is about seven tenths of that width, and the second a little under nine tenths.
- *(removing)* **SEC-4** Two level arrows: one from the App box to the Systems box, one from the Systems box to the Platform box. Each runs down from the middle of the upper box's bottom edge to the top edge of the box below, and points down. Replaced by SEC-7.
- *(pending)* **SEC-7** Between the App and the Systems box, and between the Systems and the Platform box:
  - desktop: a level arrow, running down from the middle of the upper box's bottom edge to the top edge of the box below, and pointing down;
  - phone: no arrow, and in its place the zoom lines: the left one runs from the upper box's bottom-left corner to the lower box's top-left corner, and the right one from the upper box's bottom-right corner to the lower box's top-right corner. Nothing else is between the two boxes.

## Complexity figure

- **FIG-1** A box's picture is its case's complexity figure, as wide as the box, with no peek of another drawing.
- **FIG-2** The App and the Systems figures each have a Before and an After:
  - desktop: Before on the left and After on the right, with an arrow between them pointing to After;
  - phone: Before above After, with an arrow between them pointing down.
- **FIG-3** The Platform figure is a single drawing, with no Before or After. On a phone it is laid out narrower and taller, showing the same things.

## View more

- **SEC-5** No case has a case page yet, so View more on each of the three boxes shows the Coming soon banner (display-box.md BOX-8).

## Motion

- *(removing)* **MO-1** Nothing in Work moves on its own: the level arrows and the figures are already there as the section scrolls into view. Replaced by MO-2.
- *(pending)* **MO-2** Nothing in Work moves on its own: the level arrows, the zoom lines and the figures are already there as the section scrolls into view.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Open a case: display-box.md A1, which isn't built for Work yet. Until a case has its own page, View more shows the Coming soon banner instead (display-box.md A2, SEC-5). | | |

## Rules

- *(removing)* **R1** The level arrows and the figures can't be pressed: clicking them does nothing. Replaced by R2.
- *(pending)* **R2** The level arrows, the zoom lines and the figures can't be pressed: clicking them does nothing.

## Journeys

- **J1 Looking at the work - desktop**:
  - open the home page and scroll to Work: three boxes, each wider than the one above, with a level arrow between each two (SEC-6, SEC-7); the App figure shows Before on the left of After (FIG-2)
  - click View more on the Systems box (A1): the Coming soon banner shows (SEC-5)
- *(removing)* **J2 Looking at the work - mobile**: J1 on a phone, with the same steps, except:
  - the App figure shows Before above After (FIG-2)

  Replaced by J3.
- *(pending)* **J3 Looking at the work - mobile**: J1 on a phone, with the same steps, except:
  - the three boxes are centred, each wider than the one above, with zoom lines between each two instead of a level arrow (SEC-6, SEC-7)
  - the App figure shows Before above After (FIG-2)
