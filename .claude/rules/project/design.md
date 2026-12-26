---
paths:
  - "design/mockup/**"
  - "design/design-language/**"
  - "src/**/*.{tsx,css}"
---

# Project design

How this site looks and moves. What every project's designs are judged by is in `.claude/rules/common/principles.md`.

## Colour

Every page and every theme follows these rules:

- The main colours are black, white and red.
- Black and white are the background and the text, each the other's contrast.
- Red is the accent.
- Every other colour is only a small touch.
- The firm lines in the drawings carry a gold halo, for an elegant feel: a small touch, like About's gold (`design/design-language/themes.md › Drawing lines`).
- A design may refine a detail, such as the role words in About, but the body stays simple and looks the same throughout.

What "black and white" means:

- Black and white name the contrast between the background and the text, not the page's literal colours.
- The sections sit on paper, above all on desktop, in v1's two layers. The desk at the sides is the warmer, darker paper, and the sheet in the middle is the brighter one.
- A phone has no sides, so the whole page is the sheet, with no contrast between layers.

## Widths

Every page is built and tested at two widths: desktop, a window 1280 px wide, and phone, a window 390 px wide.

A third width, wide desktop, is a window 1440 px wide or wider, where some sections sit two to a row: the product section's cards and the Projects section's boxes.

- Only the items that differ there are specced and tested at 1440 as well. Such an item gives the wide desktop a bullet of its own, and its desktop bullet then means a desktop window narrower than 1440.
- Every other item and test stays on the two widths.
- Other widths are neither specced nor tested.

## Themes

Two themes, **paper** (light) and **ink** (dark), share one variable contract: black and white are the paper and the ink, red is the accent (`› Colour`). The variables, their values and their contrast are in `design/design-language/themes.md`.

- **One theme per page**: it lives only on `<html data-theme>`, and a `data-theme` scope is never nested.
- **Colour is by role, never by palette**: a title is `ink`, a note is `ink-muted`, a rule is `hairline`.
- **Both themes declare the same custom properties** in `globals.css`, and so does the system-dark default. A new variable lands in all three in the same change, named by role (`npm run check:themes`).
- **A component that must look different in ink**, such as the seal's character, uses the `ink:` variant, so the first paint is right before any script runs.

### Contrast

- Every palette value is measured: the WCAG contrast ratio of each colour on each paper.
- The ratio informs the choice and isn't a hard bar. Text has to read comfortably on both papers, as the owner judges it, and 4.5:1 is the reference a colour below it is checked against.
- `--hairline` is never text.
- A palette change re-measures and updates the table in `design/design-language/themes.md › Variables` in the same change.

### What a colour change updates

Changing a theme's colours touches these together:

- `src/app/globals.css`: both theme blocks and the system-dark default;
- `design/design-language/themes.md › Variables`;
- `src/app/icon.svg`: the seal's red.

## Type

Which files the faces are, and About's role words: `design/design-language/README.md › Type`.

- **Source Serif 4** (`font-serif`): questions, stories, headings in later sections.
- **Geist** (`font-sans`): what was built; body text; the skeleton's header and section titles.
- **Geist Mono** (`font-mono`): only what is measured or labelled: dates, numbers, roles, kickers, the rail's names, a section card's name and position, a banner.
- No brush faces. Chinese characters appear only where they mean something (chapter numerals, the seal, words a drawing quotes), set in a Song face.

## Motion

Motion is small and short.

### What moves on its own

- The fireworks in the background.
- Elsewhere, a part of the page moves only where its design calls for it, small and in one place. For example, the rainbow flows through About's raver, and the grey wash drifts through its critical thinker.
- The paper never moves.

### When it moves

- What moves on its own moves only while it is in the window and the reader is in the page's window.
- What moves on its own pauses where it is when it is scrolled away, or when the reader is in another window or app. It goes on from there once it is in view again and the reader is back.
- A drawing that moves plays at the screen's own rate. How it does so, and which motions its parts can play: `.claude/rules/project/drawings.md › Drawings that move`.

### Transitions

- Every transition uses the `ease` curve.
- A transition lasts longer the more of the page it changes:
  - about 0.2 s for a change of colour, or a label fading in or out;
  - about 0.25 s for a control changing its shape or what it shows;
  - 0.4 to 0.45 s for the seal's stamp, and for the whole page fading to the other theme.
- A transition changes opacity or transform, and a colour or a size only where that is the change itself.

### Reduced motion

When the reader's system asks for reduced motion (`prefers-reduced-motion`), every transition and animation is off.

### Where the rest lives

A motion's own length is in its page's spec. How motion is chosen beyond this is open, in issue #4.
