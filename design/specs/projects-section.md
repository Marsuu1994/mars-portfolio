# Projects section (/v1#projects)

## Context

- Projects section: the third section of the home page, titled **Projects**. Its link in the header reads **Projects**. The page around it, with its header, its rail on the right on desktop, its sheet, fireworks and themes, is in [home.md](./home.md).
- Section - parts, from top to bottom:
  - Title line: the title, **Projects**, with View all at its right end once there are more than four projects.
  - Tagline: one line under the title. It is a placeholder until the owner writes it.
  - Projects: four, each shown in a display box ([common/display-box.md](./common/display-box.md)) holding one case.
- Project: one thing Mars has made. Each project's box has its name on the seal strip, and holds one case: its picture, and a title and a description in its text. A project's title, description and drawing are the owner's to write; until a project's are written, its box shows a placeholder title and description, and a concept sketch for its picture.
- Stage: how far a project has come, such as **design phase** or **v0**. A project whose stage the owner has named shows it on its seal strip after its name.
- Picture: a drawing of the project, never a screenshot.
- Idea Library drawing: the Idea Library box's picture, which moves. What it shows and how it moves is in [idea-library-drawing.md](./idea-library-drawing.md).
- View all: the link to the projects page.
- Projects page: a page of every project. It isn't designed yet.
- Project page: a project's own page, which View more leads to. It isn't designed yet.

## Section

- **SEC-1** The section shows, from top to bottom: its title line, the tagline and the projects' boxes.
- **SEC-2** The four boxes, in this order, each with its project's name on its seal strip (display-box.md BOX-3):
  - **SEC-2-1** **Mars Portfolio**;
  - *(removing)* **SEC-2-2** **Diary to Paint**; replaced by SEC-2-5;
  - *(pending)* **SEC-2-5** **Diary to Paint - v0**: its name, then a space, a hyphen, a space and its stage, all in the name's own style;
  - *(removing)* **SEC-2-3** **Idea Library**; replaced by SEC-2-6;
  - *(pending)* **SEC-2-6** **Idea Library - design phase**, written the same way as SEC-2-5;
  - **SEC-2-4** **Lets Cook**.

  Nothing shows at the right end of a seal strip.
- **SEC-3** How the boxes sit, in the order of SEC-2:
  - **SEC-3-1** wide desktop: two to a row, in two rows, all four the same width, left to right and then top to bottom. The two boxes in a row are the same height;
  - **SEC-3-2** desktop and phone: one to a row, from top to bottom.
- **SEC-7** A box's picture is its project's drawing, shown as in any box with one case (display-box.md BOX-13). Each drawing follows the theme, apart from a painting or a photo in it, which looks the same in both themes.
- *(pending)* **SEC-8** The Idea Library box's text is its own, no longer a placeholder: its title and description are the ones the owner wrote. On a phone the title fits on one line and the description on two, so neither is cut with an ellipsis (display-box.md BOX-5).

## View all

- **ALL-3** Whether View all shows:
  - **ALL-3-1** four projects or fewer: it doesn't, and the title line holds only the title;
  - **ALL-3-2** more than four: it shows at the right end of the title line. The section still shows only four boxes (R2).
- **ALL-1** View all looks like View more (display-box.md BOX-6), and changes the same way when you point at it (display-box.md BOX-7).
- **ALL-2** The projects page doesn't exist yet, so pressing View all shows the Coming soon banner (display-box.md BOX-9, BOX-11), and the page stays where it is. View all and View more share the one banner: pressing either while it shows starts its time again (display-box.md BOX-10).

## View more

- **SEC-5** No project has a project page yet, so View more on each of the four boxes shows the Coming soon banner (display-box.md BOX-8).

## Motion

- *(removing)* **MO-1** Nothing in Projects moves on its own: the pictures are already there, still, as the section scrolls into view. The Coming soon banner's motion is display-box.md BOX-11. Replaced by MO-3.
- *(pending)* **MO-3** The Idea Library drawing is the only picture in Projects that moves on its own (idea-library-drawing.md MO-1); the other three pictures are already there, still, as the section scrolls into view. The Coming soon banner's motion is display-box.md BOX-11.
- **MO-2** When the window's width crosses 1440 px, such as a browser window dragged narrower, the boxes change between two and one to a row (SEC-3) at once, with no motion.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Open a project: display-box.md A1, which isn't built for Projects yet. Until a project has its own page, View more shows the Coming soon banner instead (display-box.md A2, SEC-5). | | |
| A2 | Look for every project | click View all, once there are more than four projects | the Coming soon banner shows, and the page stays where it is (ALL-2) |
| A3 | See that View all can be pressed | point at View all, on desktop | it gets an underline (ALL-1) |

## Rules

- **R1** The pictures can't be pressed: clicking them does nothing. View more and View all are the section's only ways in.
- **R2** The section shows at most four projects. Left open on purpose until the owner decides them: which four show once there are more, and where View more leads once a project has a page of its own.

## Journeys

- **J1 Looking at the projects - desktop**, with the four projects of SEC-2:
  - **J1-1** open the home page and scroll to Projects: four boxes, one to a row (SEC-3), and the title line holds only the title (ALL-3)
  - **J1-2** click View more on the Idea Library box (A1): the Coming soon banner shows (SEC-5)
- **J2 Looking at the projects - mobile**: J1 on a phone, with the same steps.
