# Detail pages

A map of this folder, for a person or an agent finding their way. It says which component draws which part of a detail page, and where its content and its tests live. What a detail page shows and does is in [`design/specs/details-page.md`](../../../../design/specs/details-page.md); this file only says where things are.

## Where a page comes from

`src/app/details/[slug]/page.tsx` builds one page for each slug ahead of time, and shows Not found for any other. It looks the slug up in `src/content/details.ts`, which groups the cases of the product section, Projects and Work by section. Each case's slug sits in its section's content file, beside its title.

## Components

Each line is a component, then the part of the page it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
DetailPage                         the page: fireworks, header, and the column on the sheet
├── Fireworks                      ../../ui/fireworks: the pencil fireworks, as on the home page
├── DetailsHeader                  the bar at the top: the brand and the seal, as on the home page
│   ├── HeaderBar                  ../../ui/page-frame: the bar the home page's header shares
│   └── Brand                      ../../ui/page-frame: the red dot and Mars, leading home
└── Sheet                          ../../ui/page-frame: the sheet the home page shares
    ├── BackLink                   the way back, above the head and again at the end
    ├── DetailHead                 the box name, the title, the description and the byline
    ├── DetailFigure               the hero: the case's drawing, framed, its height capped
    └── MoreDetails                more from: the section's other cases
```

Every component here renders on the server, except `BackLink`, which runs in the browser to go back to the spot left. The seal and the fireworks are their own client components.

## The other files

- `updatedLabel.ts`: the byline's date, from the day the page was last updated.
- `constants.ts`: the brand's label, the byline's author, the room above the way back, and how tall the hero and more from's drawings get at most.
- `../../ui/spot-left/`: the spot left on the home page. View more keeps it, a way back asks for it, and `OpenAtSpotLeft` on the home page opens there before its first paint.
- `drawing-cap-*` in `src/app/globals.css`: caps a drawing's height by narrowing it, reading the width over height each drawing's frame sets.

## Tests

- `DetailPage.component.test.tsx`: the spec's items, on a desktop and a phone screen.
- `src/content/details.unit.test.ts`: the addresses and the slugs.
- `updatedLabel.unit.test.ts`: the byline's date.
- `../../ui/spot-left/spotLeft.unit.test.ts`: when the home page returns to the spot left.
- `e2e/details-page.spec.ts`: the journeys, the Not found page, the tab's title, and the home page at the spot left before React runs.
