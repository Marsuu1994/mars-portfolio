---
paths:
  - "design/mockup/**"
  - "design/design-language/**"
  - "src/**/*.{tsx,css}"
  - "src/content/articles/**"
---

# Project design

How this site looks and moves. How themes, widths and motion work in any project is in `.claude/rules/common/design.md`, and what every project's designs are judged by is in `.claude/rules/common/principles.md`.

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

- **A colour's role**: a title is `ink`, a note is `ink-muted`, a rule is `hairline`.
- **The system-dark default** in `globals.css` declares the same custom properties as the two themes, so a new variable lands in all three.
- **A component that must look different in ink**, such as the seal's character, uses the `ink:` variant, so the first paint is right before any script runs.

### Contrast

- What is measured is the WCAG contrast ratio of each colour on each paper.
- The ratio informs the choice and isn't a hard bar. Text has to read comfortably on both papers, as the owner judges it, and 4.5:1 is the reference a colour below it is checked against.
- `--hairline` is never text.
- The contrast table is in `design/design-language/themes.md › Variables`.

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

No motion stays on under reduced motion (`.claude/rules/common/design.md › Motion`).

### Where the rest lives

A motion's own length is in its page's spec. How motion is chosen beyond this is open, in issue #1.

## Captions

A caption is optional, for a drawing and for a picture of the real product alike.

- A figure gets a caption only when the reader needs something the figure and the text around it don't say, such as what the red frames mean in a grid.
- A caption is short.
- A video in an article has a caption, which says whose work it is.

How a caption looks is in `design/specs/details-page.md › Article`.

## Mockups

- The 设计 tab (`.claude/rules/common/mockups.md › The four tabs`) is one page, whatever the number of parts.
- A mockup draws a part of an article as `design/specs/details-page.md › Article` says, unless the design changes that item. For example, a caption is centred under its figure (`design/specs/details-page.md › FIG-2`).
