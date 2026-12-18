# Work section

A map of this folder, for a person or an agent finding their way: which component draws which part of the section, and where its content and its tests live. What the section shows and does is in [`design/specs/work-section.md`](../../../../design/specs/work-section.md), and what every display box is in [`design/specs/common/display-box.md`](../../../../design/specs/common/display-box.md); this file only says where things are.

## Where the section comes from

`src/app/page.tsx` renders `WorkSection` for the Work section. It hands the section its content from `src/content/workSection.ts`:

- the employer label's name and years, and the tagline;
- the three stages, each with its title, company, team, months and bio, and its case: its box's name, title and description, and which figure it shows;
- the Earlier label and the earlier jobs.

The figures and the words drawn in them are in `../drawings/`.

Where a section's content sits, on the sheet or across a phone's screen, is the page's, not this folder's: `SectionShell` (`../sections`), the home spec's SEC-6, and `src/app/HomePage.component.test.tsx`.

## Components

Each line is a component, then the part of the section it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
WorkSection                        the section, top to bottom
├── SectionShell                   ../sections: the address, margins and hairline every section shares
│   ├── SectionTitle               ../sections: the title, Work, alone in its header
│   ├── EmployerLabel              the companies and the years: one line on desktop, two centred on a phone
│   │   ├── WePayLogo              WePay's mark and wordmark, in WePay's colours
│   │   └── ChaseMark              Chase's octagon, in Chase's blue
│   ├── the tagline                a paragraph of WorkSection's own, under the employer label
│   ├── the stages                 a column of WorkSection's own: on the left on desktop, centred on a phone
│   │   ├── Stage × 3              a level wider than the one above: its head, its bio and its box
│   │   │   └── DisplayBox         ../../ui/display-box: the case's box
│   │   │       ├── DrawingFigure  ../drawings: the picture, the case's complexity figure
│   │   │       └── BoxText        ../../ui/display-box: the title, View more and the description
│   │   └── LevelArrow × 2         the red dashed arrow from a stage's box down to the next stage
│   └── EarlierJobs                the Earlier label and the two earlier jobs, in words only
```

Every component here renders on the server. View more is the display box's own client component, and shows the page's one Coming soon banner, `ComingSoonBanner` (`../../ui/display-box`), which `src/app/page.tsx` puts around the sections.

## The other files

- `constants.ts`: each stage's width on desktop and on a phone, which its box and the level arrow below it follow. It also holds the small type of the years, the months and the Earlier label, and the bold style of a name.
- `src/app/globals.css`: the two logos' brand colours, in its `@theme`.
- `../drawings/`: where the section's figures are, with every other section's drawings (its README).

## Tests

- `WorkSection.component.test.tsx`: the spec's items, on a desktop and a phone screen, and the earlier jobs on the wide desktop.
- `e2e/work-section.spec.ts`: the two journeys, one test for both widths.
- The display box's own items are held by `src/components/ui/display-box/DisplayBox.component.test.tsx`, with its helpers in `test/component/displayBox.ts`.
