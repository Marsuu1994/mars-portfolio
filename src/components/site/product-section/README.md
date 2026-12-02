# Product section

A map of this folder, for a person or an agent finding their way: which component draws which part of the section, and where its content, its state and its tests live. What the section shows and does is in [`design/specs/product-section.md`](../../../../design/specs/product-section.md), and what every display box is in [`design/specs/common/display-box.md`](../../../../design/specs/common/display-box.md); this file only says where things are.

## Where the section comes from

`src/app/v1/page.tsx` renders `ProductSection` for the Mars Workbench section, and hands it its content from `src/content/productSection.ts`: the tagline, and the four cards with their cases.

Where a section's content sits on the sheet and beside the rail is the page's, not this folder's: `SectionShell` (`../sections`), the home spec's SEC-6, and `src/app/v1/V1Page.component.test.tsx`.

## Components

Each line is a component, then the part of the section it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
ProductSection                     the section: title, tagline, demo, cards
├── SectionShell                   ../sections: the address, margins and hairline every section shares
│   ├── SectionHeading             ../sections: the title, Mars Workbench, with the tagline below it
│   │   └── SectionTitle           ../sections: the title
│   ├── DemoPlaceholder            the dashed frame that keeps the demo's place (#21)
│   └── SectionCards               the four cards, one to a row
│       └── SectionCard × 4        client: one card, a carousel of its cases
│           └── DisplayBox         ../../ui/display-box: the seal strip with the card's name, the picture, the text
│               ├── the position   at the seal strip's right end
│               ├── drawing area   a render function, the box's picture: the strip of drawings that scrolls sideways
│               │   ├── CaseDrawingFigure × 3    sketches/: a case's drawing, as an SVG
│               │   │   └── one sketch           sketches/: the one the case's `drawing` names
│               │   └── CarouselArrow × 2        previous and next: a strip at each edge, with a chevron
│               └── CaseText × 3   a case's text, a BoxText (../../ui/display-box); only the current case's shows
```

`SectionCard` is the client component; it renders `CarouselArrow` and `CaseText`, so those run in the browser too. View more is the display box's own client component, and shows the page's one Coming soon banner, `ComingSoonBanner` (`../../ui/display-box`), which `src/app/v1/page.tsx` puts around the sections. Everything above `SectionCard` is rendered on the server.

## State

- Which case a card shows: `SectionCard` holds it, one number per card. An arrow or an arrow key scrolls the strip and sets it; after a swipe it is read back from where the strip stopped.
- Whether the Coming soon banner shows: `ComingSoonBanner` (`../../ui/display-box`) holds it for the whole page, through `useTimedToast` (`../../ui/toast`).

## The other files

- `carouselPosition.ts`: the carousel's arithmetic, as pure functions: which case the strip has scrolled to, which case a step leads to, and the position's text.
- `constants.ts`: the peek's width and the labels.
- `sketches/sketchStyles.ts`: the pencil strokes and fills the sketches share.
- `sketches/*Sketch.tsx`: six placeholder sketches. `CaseDrawingFigure` picks one by the case's `drawing`, so a new drawing is a new sketch, a new value of `CaseDrawing` in the content file, and a line in its map.

## Tests

- `ProductSection.component.test.tsx`: the spec's items, on a desktop and a phone screen. What the card has as a display box is held by `src/components/ui/display-box/DisplayBox.component.test.tsx`.
- `carouselPosition.unit.test.ts`: the carousel's arithmetic.
- `e2e/product-section.spec.ts`: the two journeys.
- `test/component/productSection.ts`: the helpers that find and measure a card's parts.
