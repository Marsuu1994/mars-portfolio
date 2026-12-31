# Page skeleton

## Context

- Page skeleton: the frame a page of the site is built on, the same on each page that shows it. It is the header at the top, the sheet the page's content sits on, and the fireworks behind it.
- Pages that show it: the home page (`design/specs/home.md`) and the detail pages (`design/specs/details-page.md`). A page's spec says what it puts in the header, and which of its parts the fireworks keep off.
- Header: a bar at the top of the page with the brand, the page's own links when it has any, and the seal.
- Brand: the red dot and **Mars** at the header's left. Where it leads is the page's own: its spec says.
- Seal: the red stamp at the header's right that switches the theme.
- Themes: `paper` (light) and `ink` (dark).
- Sheet: on desktop, the lighter paper in the middle that the page's content sits on, with darker paper on either side. On a phone, the page is one paper.
- Fireworks: small pencil fireworks that go off in the background.

## States

- **ST-1** Until a theme is picked in the tab (ST-4), a page opens in the system's theme, and the seal shows it (TH-1):
  - **ST-1-1** system set to light: `paper`;
  - **ST-1-2** system set to dark: `ink`.
- **ST-2** Until you pick a theme in the tab, the page follows the system. If you change the system's light or dark setting while the page is open, the page changes with it.
- **ST-3** Once you pick a theme with the seal, the page stays on it, even if the system's setting changes.
- **ST-4** A theme you pick stays with you in the tab until you reload:
  - **ST-4-1** a page you open from a link, or go back to, opens in the theme you picked, from the moment it appears;
  - **ST-4-2** reloading a page, or opening one in a new tab, opens it in the system's theme again.

## Header

- **HD-1** The header stays at the top while you scroll.
- **HD-2** The header shows, from left to right:
  - **HD-2-1** the brand:
    <!-- doc-style: allow list-depth — a width of the brand, a bullet each as `.claude/rules/common/specs.md` asks -->
    - desktop: a red dot and **Mars**;
    <!-- doc-style: allow list-depth — a width of the brand, a bullet each as `.claude/rules/common/specs.md` asks -->
    - phone: only the red dot;
  - **HD-2-2** the page's own links, when its spec gives it any;
  - **HD-2-3** the seal.

## Theme

- **TH-1** The seal shows 墨 in `paper` and 纸 in `ink`, from the moment the page appears.
- **TH-2** Pressing the seal switches the whole page to the other theme.
- **TH-3** The seal's hint, **Switch paper and ink**:
  - **TH-3-1** desktop: it shows as soon as you point at the seal, with no wait, or when the seal has keyboard focus;
  - **TH-3-2** phone: no hint shows.

## Fireworks

- **FW-1** Fireworks go off in the background, behind the content. They never block a click.
- **FW-7** Where they go off:
  - **FW-7-1** desktop: only in the margins on either side of the sheet;
  - **FW-7-2** phone: anywhere except the header, anything that can be tapped, and the parts the page's spec keeps them off. A firework neither bursts on those nor rises across them.
- **FW-3** The most on screen at once:
  - **FW-3-1** desktop: 22;
  - **FW-3-2** phone: 12.
- **FW-5** Fireworks scroll with the page.
- **FW-6** Two fireworks never burst on top of each other.

## Motion

- **MO-9** Each firework lasts about 1.3 seconds, then it's gone. New ones keep going off, up to the most on screen (FW-3).
  - **MO-9-1** Reduced motion: the fireworks stand still. Still ones are drawn from the top of the page to the bottom, in the places FW-7 allows.
- **MO-10** While the reader is in another window or app, the fireworks stand still, and still scroll with the page (FW-5). When the reader comes back, they carry on from where they stopped.
- **MO-3** Pressing the seal plays a quick stamp, about 0.4 seconds. Then the seal is back as it was.
  - **MO-3-1** Reduced motion: no stamp.
- **MO-4** Pointing at and pressing the seal:
  - **MO-4-1** desktop: pointed at, it turns a little and grows a little over about 0.25 seconds, and goes back the same way when the pointer leaves;
  - **MO-4-2** phone: pointing does nothing;
  - **MO-4-3** pressed, on both: it shrinks a little while held, and is back as it was once let go;
  - **MO-4-4** reduced motion: on desktop it still turns and grows, and on both it still shrinks while pressed, without the animation.
- **MO-5** Pressing the seal fades every colour on the page to the new theme together, over about 0.45 seconds. The fireworks and the building site (`design/specs/common/building-site.md`) don't fade: they change to the new theme's colours at once.
  - **MO-5-1** Reduced motion: the theme switches at once.
  - **MO-5-2** A change of the system's setting (ST-2) switches the page at once, without the fade.
- **MO-6** The seal's hint (TH-3) fades in over about 0.2 seconds, and fades out the same way when it goes.
  - **MO-6-1** Reduced motion: it shows and goes at once.

## Actions

| ID | Action | Where & how | Result |
| --- | --- | --- | --- |
| A1 | Switch the theme | click the seal in the header | the page switches theme (TH-2, MO-5), and the seal plays its stamp (MO-3) |
| A2 | See what the seal does | point at the seal, on desktop | its hint shows (TH-3), and it turns and grows a little (MO-4) |
