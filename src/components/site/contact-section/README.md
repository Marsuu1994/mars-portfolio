# Contact section

A map of this folder, for a person or an agent finding their way: which component draws which part of the section, and where its content and its tests live. What the section shows and does is in [`design/specs/contact-section.md`](../../../../design/specs/contact-section.md); this file only says where things are.

## Where the section comes from

`src/app/v1/page.tsx` renders `ContactSection` for the Contact section, and hands it its content from `src/content/contactSection.ts`: the tagline, and the three contact lines with their names, addresses and where each one leads.

Where a section's content sits, on the sheet or across a phone's screen, is the page's, not this folder's: `SectionShell` (`../sections`), the home spec's SEC-6, and `src/app/v1/V1Page.component.test.tsx`.

## Components

Each line is a component, then the part of the section it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
ContactSection                     the section: title, tagline, contact lines; at least 60% of the window tall
├── SectionShell                   ../sections: the address, margins and hairline every section shares
│   ├── SectionHeading             ../sections: the title, Contact, with the tagline below it
│   │   └── SectionTitle           ../sections: the title
│   └── the list of lines          a list of ContactSection's own: one row on desktop, one under the other on a phone
│       └── ContactLineItem × 3    one line: its name, and its address, the line's only link
```

Every component here renders on the server: the section has no state, and the only thing that changes is the address's underline while it is pointed at, which is CSS.

## The other files

- `constants.ts`: what makes a link open in a new tab, and the list's accessible name.

## Tests

- `ContactSection.component.test.tsx`: the spec's items, on a desktop and a phone screen.
- `e2e/contact-section.spec.ts`: the two journeys.
- `test/component/homePage.tsx`: the home page's helpers, which find the section and measure it.
