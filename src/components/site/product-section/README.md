# Product section

A map of this folder, for a person or an agent finding their way: which component draws which part of the section, and where its content, its state and its tests live. What the section shows and does is in [`design/specs/product-section.md`](../../../../design/specs/product-section.md), and what every display box is in [`design/specs/common/display-box.md`](../../../../design/specs/common/display-box.md); this file only says where things are.

## Where the section comes from

`src/app/v1/page.tsx` renders `ProductSection` for the Mars Workbench section, and hands it its content from `src/content/productSection.ts`: the tagline, the demo (its two videos with their posters, and its caption), and the four cards with their cases. The videos and their posters are files in `public/`, copied from a release of the private `mars-video` repository; `config.demoVideoRelease` in `package.json` names which one.

Where a section's content sits, on the sheet or across a phone's screen, is the page's, not this folder's: `SectionShell` (`../sections`), the home spec's SEC-6, and `src/app/v1/V1Page.component.test.tsx`.

## Components

Each line is a component, then the part of the section it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
ProductSection                     the section: title, tagline, demo, cards
├── SectionShell                   ../sections: the address, margins and hairline every section shares
│   ├── SectionHeading             ../sections: the title, Mars Workbench, with the tagline below it
│   │   └── SectionTitle           ../sections: the title
│   ├── Demo                       demo/: the demo video, with its caption under it
│   │   └── DemoVideo              demo/, client: the frame, the poster under it, and the version this width plays
│   │       └── DemoPlayer         demo/: one version's video, playing while half of it is in the window
│   │           └── DemoButton     demo/: the Play or the Replay button, in the video's middle
│   └── SectionCards               the four cards, in a BoxGrid (../../ui/display-box): one to a row, two on a wide desktop
│       └── SectionCard × 4        client: one card, a carousel of its cases
│           └── DisplayBox         ../../ui/display-box: the seal strip with the card's name, the picture, the text
│               ├── the position   at the seal strip's right end
│               ├── drawing area   a render function, the box's picture: the strip of drawings that scrolls sideways
│               │   ├── CaseDrawingFigure × 3    sketches/: a case's drawing, in a SketchFrame (../../ui/sketch)
│               │   │   └── one sketch           sketches/: the one the case's `drawing` names
│               │   └── CarouselArrow × 2        previous and next: a strip at each edge, with a chevron
│               └── CaseText × 3   a case's text, a BoxText (../../ui/display-box); only the current case's shows
```

`SectionCard` and `DemoVideo` are the client components; `SectionCard` renders `CarouselArrow` and `CaseText`, and `DemoVideo` renders `DemoPlayer` and `DemoButton`, so those run in the browser too. On the server, and until the page hydrates, `DemoVideo` shows only the poster: which version to play is known only in the browser. View more is the display box's own client component, and shows the page's one Coming soon banner, `ComingSoonBanner` (`../../ui/display-box`), which `src/app/v1/page.tsx` puts around the sections. Everything above `SectionCard` and `DemoVideo` is rendered on the server.

## State

- Which case a card shows: `SectionCard` holds it, one number per card. An arrow or an arrow key scrolls the strip and sets it; after a swipe it is read back from where the strip stopped.
- The demo video, in `DemoPlayer`: where it is in its one play-through (not started, started, ended, or not loadable), whether half of it is in the window, and whether it waits for the Play button. A new version, when the window changes between the desktop and the phone layout, is a new `DemoPlayer`, so it starts over.
- Whether the Coming soon banner shows: `ComingSoonBanner` (`../../ui/display-box`) holds it for the whole page, through `useTimedToast` (`../../ui/toast`).

## The other files

- `carouselPosition.ts`: the carousel's arithmetic, as pure functions: which case the strip has scrolled to, which case a step leads to, and the position's text.
- `constants.ts`: the peek's width and the labels.
- `demo/constants.ts`: how much of the demo video has to be in the window for it to play.
- `../../ui/sketch/sketchStyles.ts`: the pencil strokes and fills the sketches share, with the Projects section's.
- `sketches/`: the case drawings. `AgenticWorkflowDrawing.tsx` is the Design card's first case, finished, on a page of its own; the five `*Sketch.tsx` are placeholder sketches, drawn in `SketchFrame`. `CaseDrawingFigure` picks one by the case's `drawing`, so a new drawing is a new component, a new value of `CaseDrawing` in the content file, and a line in its map.

## Tests

- `ProductSection.component.test.tsx`: the spec's items, on a desktop and a phone screen, but the demo video's. What the card has as a display box is held by `src/components/ui/display-box/DisplayBox.component.test.tsx`.
- `demo/Demo.component.test.tsx`: the demo video's items, on both screens.
- `carouselPosition.unit.test.ts`: the carousel's arithmetic.
- `e2e/product-section.spec.ts`: the four journeys.
- `test/component/productSection.ts`: the helpers that find and measure a card's parts; `test/component/demoVideo.ts`, the demo video's.
