# About section

A map of this folder, for a person or an agent finding their way. It says which component draws which part of the section, and where its content, its fonts and its tests live. What the section shows and does is in `design/specs/about-section.md`; this file only says where things are.

## Where the section comes from

`src/app/page.tsx` renders `AboutSection` for the first section, and hands it its content from `src/content/aboutSection.ts`: the name, the punchline, and the five role words, each in the lettering it is drawn in, or, like pragmatic perfectionist, in parts lettered unlike each other.

Where a section's content sits, on the sheet or across a phone's screen, is the page's, not this folder's: `SectionShell` (`../sections`), `design/specs/home.md › SEC-6`, and `src/app/HomePage.component.test.tsx`.

## Components

Each line is a component, then the part of the section it draws. Indentation says what sits inside what. A name with no folder is a file here.

```text
AboutSection                       the section: three fifths of the window, its content centred below the header
├── SectionShell                   ../sections: the address and margins every section shares; About has no title
│   ├── the name                   the page's h1, Liangjun (Mars) Chu, a line of AboutSection's own
│   ├── the punchline              a line of AboutSection's own, sized by the width it has
│   └── RoleWords                  the five role words: one line on desktop, one to a line on a phone
│       └── RoleWordText × 5       a word: a span in its own lettering, from RoleWordText's map of letterings;
│                                  pragmatic perfectionist is two, pragmatic and perfectionist, a space between
```

`RoleWordText` letters the role words in a detail page's article too (`../details-page/ArticleRole.tsx`).

Every component here but `RoleWords` and the `RoleWordText` in it is rendered on the server:

- Nothing in About responds to the reader. The rainbow through raver and the grey wash through critical thinker move by CSS alone, from the moment the page opens, before `RoleWords` runs.
- `RoleWords` is a client component only to stop them. They stop while the role words are out of the window or the reader is in another window or app (`useInWindowAndFocused`, `../../ui`).

## The other files

- `monocraftFont.ts`: loads Monocraft, the pixel face of software engineer, from `public/fonts/monocraft-subset.woff2`: Monocraft cut down to the letters of "software engineer". Its licence, the SIL Open Font License 1.1, is `public/fonts/Monocraft-OFL.txt`.
- `cinzelFont.ts`: loads Cinzel 500, the carved capitals of perfectionist, from `public/fonts/cinzel-500-subset.woff2`: Cinzel at weight 500, cut down to the letters of "perfectionist". Its licence, the SIL Open Font License 1.1, is `public/fonts/Cinzel-OFL.txt`.
- `constants.ts`:
  - the role words' list label;
  - how much of the list has to be in the window for its rainbow and grey wash to move;
  - the class that pauses them.
- Elsewhere: Cormorant Garamond, code artist's face, and Source Serif 4, the punchline's, are loaded in `src/app/fonts.ts`. The gold, the rainbow, `text-gold`, `text-rainbow`, the rainbow's flow, `guide-lines` (perfectionist's guide lines), `grey-wash` and its drift are in `src/app/globals.css`, and the colours are measured in `design/design-language/themes.md`.

## Tests

- `AboutSection.component.test.tsx`: the spec's items, on a desktop and a phone screen.
- `e2e/about-section.spec.ts`: the two journeys, and what only a real page load shows: the faces the build serves, and the punchline's lines at every width.
- `test/component/aboutSection.ts`: the helpers that find About's parts and read their colours.
