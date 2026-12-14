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
│   │       └── DemoPlayer         demo/: one version's video, playing while half of it is in the window and the window has focus
│   │           └── DemoButton     demo/: the Play or the Replay button, in the video's middle
│   └── SectionCards               the four cards, in a BoxGrid (../../ui/display-box): one to a row, two on a wide desktop
│       └── DisplayBox × 4         ../../ui/display-box: one card; with more than one case, a BoxCarousel
│           └── DrawingFigure      ../drawings: each case's drawing, the one its `drawing` names (../sections/boxCases.tsx)
│               └── DrawingPlayer  ../drawings, client: around the Engineering card's drawing, the one that moves
```

Each card holds one case for now; a card with more would show them in the display box's carousel (`BoxCarousel`, `../../ui/display-box`), a client component. `DemoVideo` is this folder's client component; it renders `DemoPlayer` and `DemoButton`, so those run in the browser too. On the server, and until the page hydrates, `DemoVideo` shows only the poster: which version to play is known only in the browser. View more is the display box's own client component, and shows the page's one Coming soon banner, `ComingSoonBanner` (`../../ui/display-box`), which `src/app/v1/page.tsx` puts around the sections. Everything else is rendered on the server, the drawings included: the Spec-Bound Autonomy drawing's animations are drawn there too, waiting, and only `DrawingPlayer` around it runs in the browser, to start and pause them.

## State

- The demo video, in `DemoPlayer`: where it is in its one play-through (not started, started, ended, or not loadable), whether half of it is in the window while the window has focus (`useInWindowAndFocused`, `../../ui`), and whether it waits for the Play button. A new version, when the window changes between the desktop and the phone layout, is a new `DemoPlayer`, so it starts over.
- The Spec-Bound Autonomy drawing's play: the SVG's own animation clock holds where it is in its loop, and `DrawingPlayer` whether it has started and whether it plays now.
- Whether the Coming soon banner shows: `ComingSoonBanner` (`../../ui/display-box`) holds it for the whole page, through `useTimedToast` (`../../ui/toast`).

## The other files

- `demo/constants.ts`: how much of the demo video has to be in the window for it to play.
- `../drawings/`: where the section's drawings are, with every other section's (its README).

## Tests

- `ProductSection.component.test.tsx`: the spec's items, on a desktop and a phone screen, but the demo video's. What the card has as a display box is held by `src/components/ui/display-box/DisplayBox.component.test.tsx`, and its carousel by `BoxCarousel.component.test.tsx` there. A card with more than one case, CARD-6's and the carousel's, is tested on `test/component/carouselCards.tsx`: the four cards, each given two test cases.
- `demo/Demo.component.test.tsx`: the demo video's items, on both screens.
- `../drawings/spec-bound-autonomy/SpecBoundAutonomyDrawing.component.test.tsx`: the Spec-Bound Autonomy drawing's items (its own spec, `design/specs/drawings/spec-bound-autonomy-drawing.md`) and CARD-7, on both screens; `e2e/spec-bound-autonomy-drawing.spec.ts`, its journeys.
- `e2e/product-section.spec.ts`: the journeys.
- `test/component/productSection.ts`: the helpers that find and measure the parts of a card with more than one case, which the carousel's tests use too; `test/component/demoVideo.ts`, the demo video's; `test/component/specBoundAutonomy.ts`, the Spec-Bound Autonomy drawing's, with `test/specBoundAutonomy.ts`, which reads the drawing at one moment for both layers.
