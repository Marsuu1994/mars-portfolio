# Projects section

A map of this folder, for a person or an agent finding their way: which component draws which part of the section, and where its content and its tests live. What the section shows and does is in [`design/specs/projects-section.md`](../../../../design/specs/projects-section.md), and what every display box is in [`design/specs/common/display-box.md`](../../../../design/specs/common/display-box.md); this file only says where things are.

## Where the section comes from

`src/app/page.tsx` renders `ProjectsSection` for the Projects section, and hands it its content from `src/content/projectsSection.ts`: the tagline, and the projects with their names, titles, descriptions, which drawing each shows and what it shows.

Where a section's content sits, on the sheet or across a phone's screen, is the page's, not this folder's: `SectionShell` (`../sections`), the home spec's SEC-6, and `src/app/HomePage.component.test.tsx`.

## Components

Each line is a component, then the part of the section it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
ProjectsSection                    the section: title line, tagline, the projects
├── SectionShell                   ../sections: the address, margins and hairline every section shares
│   ├── SectionHeading             ../sections: the title, Projects, with the tagline below it
│   │   ├── SectionTitle           ../sections: the title
│   │   └── ViewMore               ../../ui/display-box: View all, at the title line's right end, past four projects
│   └── BoxGrid                    ../../ui/display-box: the projects, one to a row, two on a wide desktop
│       └── DisplayBox × 4         ../../ui/display-box: the box, with the project's name on its seal strip
│           ├── DrawingFigure      ../drawings: the picture, the project's drawing
│           └── BoxText            ../../ui/display-box: the title, View more and the description
```

Every component here renders on the server, except View more and View all, the display box's own client component. View more links to the project's detail page (`../details-page`). View all shows the page's one Coming soon banner, `ComingSoonBanner` (`../../ui/display-box`), which `src/app/page.tsx` puts around the sections.

## The other files

- `shownProjects.ts`: which projects the section shows, at most four, and whether View all shows; and what a project's seal strip reads, its name and then its stage when the owner names one.
- `constants.ts`: how many projects show, View all's words, and what stands between a name and its stage.
- `../drawings/`: where the section's drawings are, with every other section's (its README).

## Tests

- `ProjectsSection.component.test.tsx`: the spec's items, on a desktop and a phone screen, and at 1440 for the layout (test/README.md › Wide desktop).
- `shownProjects.unit.test.ts`: which projects show.
- `e2e/projects-section.spec.ts`: the two journeys.
- The display box's own items are held by `src/components/ui/display-box/DisplayBox.component.test.tsx`, with its helpers in `test/component/displayBox.ts`.
