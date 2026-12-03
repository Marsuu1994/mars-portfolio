# Projects section (/v1#projects)

## Context

- Projects section: the third section of the home page, titled **Projects**. Its link in the header reads **Projects**. The page around it, with its header, its rail on the right on desktop, its sheet, fireworks and themes, is in [home.md](./home.md).
- Section - parts, from top to bottom:
  - Title line: the title, **Projects**, with View all at its right end once there are more than four projects.
  - Tagline: one line under the title. It is a placeholder until the owner writes it.
  - Projects: four, each shown in a display box ([common/display-box.md](./common/display-box.md)).
- Project: one thing Mars has made. Each project's box has its name on the seal strip, its picture, and a title and a description in its text, which are placeholders until the owner writes them.
- Picture: a drawing of the project. For now each one is a concept sketch, never a screenshot.
- View all: the link to the projects page.
- Projects page: a page of every project. It isn't designed yet.
- Project page: a project's own page, which View more leads to. It isn't designed yet.

## Section

- *(pending)* **SEC-1** The section shows, from top to bottom: its title line, the tagline and the projects' boxes.
- *(pending)* **SEC-2** The four boxes, in this order, each with its project's name on its seal strip (display-box.md BOX-3):
  - **Mars Portfolio**;
  - **Diary to Paint**;
  - **Idea Library**;
  - **Lets Cook**.

  Nothing shows at the right end of a seal strip.
- *(pending)* **SEC-3** How the boxes sit, in the order of SEC-2:
  - wide desktop: two to a row, in two rows, all four the same width, left to right and then top to bottom. The two boxes in a row are the same height;
  - desktop and phone: one to a row, from top to bottom.
- *(pending)* **SEC-4** A box's picture is its project's drawing, as wide as the box, 4 wide to 3 tall: the shape of one drawing on a section card in the product section (product-section.md DRAW-1), with no peek of another drawing. Each drawing follows the theme.

## View all

- *(pending)* **ALL-3** Whether View all shows:
  - four projects or fewer: it doesn't, and the title line holds only the title;
  - more than four: it shows at the right end of the title line. The section still shows only four boxes (R2).
- *(pending)* **ALL-1** View all looks like View more (display-box.md BOX-6), and changes the same way when you point at it (display-box.md BOX-7).
- *(pending)* **ALL-2** The projects page doesn't exist yet, so pressing View all shows the Coming soon banner (display-box.md BOX-9, BOX-11), and the page stays where it is. View all and View more share the one banner: pressing either while it shows starts its time again (display-box.md BOX-10).

## View more

- *(pending)* **SEC-5** No project has a project page yet, so View more on each of the four boxes shows the Coming soon banner (display-box.md BOX-8).

## Motion

- *(pending)* **MO-1** Nothing in Projects moves on its own: the pictures are already there, still, as the section scrolls into view. The Coming soon banner's motion is display-box.md BOX-11.
- *(pending)* **MO-2** When the window's width crosses 1440 px, such as a browser window dragged narrower, the boxes change between two and one to a row (SEC-3) at once, with no motion.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| *(pending)* A1 | Open a project: display-box.md A1, which isn't built for Projects yet. Until a project has its own page, View more shows the Coming soon banner instead (display-box.md A2, SEC-5). | | |
| *(pending)* A2 | Look for every project | click View all, once there are more than four projects | the Coming soon banner shows, and the page stays where it is (ALL-2) |
| *(pending)* A3 | See that View all can be pressed | point at View all, on desktop | it gets an underline (ALL-1) |

## Rules

- *(pending)* **R1** The pictures can't be pressed: clicking them does nothing. View more and View all are the section's only ways in.
- *(pending)* **R2** The section shows at most four projects. Left open on purpose until the owner decides them: which four show once there are more, and where View more leads once a project has a page of its own.

## Journeys

- *(pending)* **J1 Looking at the projects - desktop**, with the four projects of SEC-2:
  - open the home page and scroll to Projects: four boxes, one to a row (SEC-3), and the title line holds only the title (ALL-3)
  - click View more on the Idea Library box (A1): the Coming soon banner shows (SEC-5)
- *(pending)* **J2 Looking at the projects - mobile**: J1 on a phone, with the same steps.
