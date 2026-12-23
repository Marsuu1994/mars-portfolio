# Detail pages

A map of this folder, for a person or an agent finding their way. It says which component draws which part of a detail page, and where its content and its tests live. What a detail page shows and does is in `design/specs/details-page.md`; this file only says where things are.

## Where a page comes from

A case's slug is the last part of its page's address: `agentic-workflow` in `/details/agentic-workflow`.

- `src/app/details/[slug]/page.tsx` builds one page ahead of time for each case's slug, and shows Not found for any other.
- It looks the slug up in `src/content/details.ts`, which groups the cases of the product section, Projects and Work by section.
- Each case's slug sits in its section's content file, beside its title.

## Components

Each line is a component, then the part of the page it draws. Indentation says what sits inside what.

```text
DetailPage                         the page on the page skeleton
├── DetailHeader                   the header: the brand, a thin line, the way back, the seal
│   └── BackLink                   the way back to the spot left, how far down the home page the reader was, in the header and again at the end
└── DetailBody                     what the sheet shows
    ├── DetailFigure               the hero: the case's drawing, framed, about as wide as on the home page and never taller than most of the window
    ├── DetailHead                 the box name, the title, the description and the byline
    ├── MoreDetails                more from: the section's other cases
    └── BackLink
```

The fireworks and the sheet come from `../page-shell/PageSkeleton`, which the home page is built on too. Every component here renders on the server, except `BackLink`. On a click it:

- reads the spot left from the tab (`../../ui/spot-left`);
- leads where `design/specs/details-page.md › A1` says.

## The other files

- `heroWidth.ts`: how wide the case's drawing shows on the home page, as the CSS variables the hero's width reads (`HERO_WIDTH` in `constants.ts`).
- `updatedLabel.ts`: the byline's date, from the day the page was last updated.
- `constants.ts`: the letter on the byline's avatar, the room above the hero, the hero's width and height, the home page's measures the hero's width reads, and more from's frames.
- `drawing-cap-*` in `src/app/globals.css`: caps a drawing's height by narrowing it, reading the width over height each drawing's frame sets.

## Tests

- `DetailPage.component.test.tsx`: the spec's items on a desktop and a phone screen, and the page skeleton's on a detail page.
- `src/content/details.unit.test.ts`: the addresses and the slugs.
- `updatedLabel.unit.test.ts`: the byline's date.
- `../../ui/spot-left/spotLeft.unit.test.ts`: when the spot left is kept, returned to and forgotten.
- `../../ui/spot-left/ForgetSpotOnRestore.component.test.tsx`: the browser's Back bringing the home page back from its cache forgets the spot.
- `e2e/details-page.spec.ts`: the journeys, and what only a real page load shows:
  - each case's address, the Not found page and the tab's title;
  - where the way back and the brand land;
  - a detail page opened in another tab, which has no spot left;
  - the home page opening at the spot left before its scripts run;
  - the browser's Back bringing the home page back where it was.
