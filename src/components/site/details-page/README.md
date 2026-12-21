# Detail pages

A map of this folder, for a person or an agent finding their way. It says which component draws which part of a detail page, and where its content and its tests live. What a detail page shows and does is in [`design/specs/details-page.md`](../../../../design/specs/details-page.md); this file only says where things are.

## Where a page comes from

`src/app/details/[slug]/page.tsx` builds one page for each slug ahead of time, and shows Not found for any other. It looks the slug up in `src/content/details.ts`, which groups the cases of the product section, Projects and Work by section. Each case's slug sits in its section's content file, beside its title.

## Components

Each line is a component, then the part of the page it draws. Indentation says what sits inside what.

```text
DetailPage                         the column on the sheet
├── BackLink                       the way back, above the head and again at the end
├── DetailHead                     the box name, the title, the description and the byline
├── DetailFigure                   the hero: the case's drawing, framed, its height capped
└── MoreDetails                    more from: the section's other cases
```

The fireworks, the header and the sheet `DetailPage` sits on come from `../page-shell/PageSkeleton`, which the root layout puts around every page. Its header picks what it shows by the page's address.

Every component here renders on the server, except `BackLink`, which runs in the browser to go back to the spot left.

## The other files

- `updatedLabel.ts`: the byline's date, from the day the page was last updated.
- `constants.ts`: the byline's author, the room above the way back, and how tall the hero and more from's drawings get at most.
- `../../ui/spot-left/`: the spot left on the home page. View more keeps it, a way back asks for it, and `OpenAtSpotLeft` on the home page opens there before its first paint.
- `drawing-cap-*` in `src/app/globals.css`: caps a drawing's height by narrowing it, reading the width over height each drawing's frame sets.

## Tests

- `DetailPage.component.test.tsx`: the spec's items, and `common/page-skeleton.md`'s on a detail page, on a desktop and a phone screen.
- `src/content/details.unit.test.ts`: the addresses and the slugs.
- `updatedLabel.unit.test.ts`: the byline's date.
- `../../ui/spot-left/spotLeft.unit.test.ts`: when the home page returns to the spot left.
- `e2e/details-page.spec.ts`: the journeys, the Not found page, the tab's title, and the home page at the spot left before React runs.
