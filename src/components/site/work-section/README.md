# Work section

A map of this folder, for a person or an agent finding their way: which component draws which part of the section, and where its content and its tests live. What the section shows and does is in [`design/specs/work-section.md`](../../../../design/specs/work-section.md), and what every display box is in [`design/specs/common/display-box.md`](../../../../design/specs/common/display-box.md); this file only says where things are.

## Where the section comes from

`src/app/v1/page.tsx` renders `WorkSection` for the Work section, and hands it its content from `src/content/workSection.ts`: the tagline, and the three cases with their names, titles, descriptions and what each figure shows. The words drawn in the figures live in the same file.

Where a section's content sits, on the sheet or across a phone's screen, is the page's, not this folder's: `SectionShell` (`../sections`), the home spec's SEC-6, and `src/app/v1/V1Page.component.test.tsx`.

## Components

Each line is a component, then the part of the section it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
WorkSection                        the section: title, tagline, the three cases
├── SectionShell                   ../sections: the address, margins and hairline every section shares
│   ├── SectionHeading             ../sections: the title, Work, with the tagline below it
│   │   └── SectionTitle           ../sections: the title
│   └── the cases                  a column of WorkSection's own: boxes on the left on desktop, centred on a phone
│       ├── DisplayBox × 3         ../../ui/display-box: the box, a level wider than the one above
│       │   ├── CaseFigure         the picture: the case's complexity figure
│       │   │   └── one figure     figures/: JarvisFigure, EmailFigure or CommerceCenterFigure
│       │   │       └── FigureFrame    figures/: the wide drawing on desktop, the narrow one on a phone
│       │   └── BoxText            ../../ui/display-box: the title, View more and the description
│       ├── LevelArrow × 2         desktop: the red dashed arrow down to the next box
│       └── ZoomLines × 2          phone: the two red dashed lines from a box's bottom corners to the next box's top corners
```

Every component here renders on the server. View more is the display box's own client component, and shows the page's one Coming soon banner, `ComingSoonBanner` (`../../ui/display-box`), which `src/app/v1/page.tsx` puts around the sections.

## The other files

- `constants.ts`: each box's width on desktop and on a phone, which the level arrow and the zoom lines below it follow, and the zoom lines' size.
- `figures/figurePen.tsx`: the pen the figures are drawn with, the theme's variables and Geist, and the small drawing helpers they share: words, boxes, paths and arrow heads.

## Tests

- `WorkSection.component.test.tsx`: the spec's items, on a desktop and a phone screen.
- `e2e/work-section.spec.ts`: the two journeys, one test for both widths.
- The display box's own items are held by `src/components/ui/display-box/DisplayBox.component.test.tsx`, with its helpers in `test/component/displayBox.ts`.
