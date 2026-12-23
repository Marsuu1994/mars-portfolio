# Design Language

The site's visual language: two themes over one variable contract, its type, its few motifs and the shape of its drawings. Implemented in `src/app/globals.css`. The page it serves is the v1 mockup (`design/spike/archived/page-skeleton.md`), and the palette below is v1's.

The skeleton is set in Geist and Geist Mono throughout, section titles included, and so is the product section's text; each later section's fonts are decided when it is designed.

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

Two themes, **paper** (light) and **ink** (dark), share one variable contract: black and white are the paper and the ink, red is the accent (`› Colour`).

- Colour is by role, never by palette: a title is `ink`, a note is `ink-muted`, a rule is `hairline`.
- The variables, their values, their contrast and what a colour change touches together are in `design/design-language/themes.md`.

## Type

- **Source Serif 4** (`font-serif`): questions, stories, headings in later sections.
- **Geist** (`font-sans`): what was built; body text; the skeleton's header and section titles.
- **Geist Mono** (`font-mono`): only what is measured or labelled: dates, numbers, roles, kickers, the rail's names, a section card's name and position, a banner.
- **About's role words** have a face each, for those words alone: **Monocraft**, a programming font drawn from Minecraft's lettering (SIL Open Font License 1.1), cut down to the letters of "software engineer"; **Cormorant Garamond** italic 600 for "code artist"; and **Cinzel** 500, carved Roman capitals that draw lower case as small capitals (SIL Open Font License 1.1), cut down to the letters of "perfectionist". "pragmatic" and "critical thinker" are set in Geist. The punchline above them is the first text set in Source Serif 4, which comes with its optical sizes.
- **Where the faces live**: every face is a file in `public/fonts/`, beside its licence (each is the SIL Open Font License 1.1), loaded with `next/font/local`: the four site faces in `src/app/fonts.ts`; Monocraft, Cinzel, the seal's and a drawing's own faces next to the component that uses them. Each file holds only the letters the site sets in it: Latin, a single phrase, or the few words of one drawing.
- No brush faces. Chinese characters appear only where they mean something (chapter numerals, the seal, words a drawing quotes), set in a Song face. The seal's 墨 and 纸 come from Noto Serif SC Black, cut down to those two characters.

## Motifs

- **The seal**: the page's signature, in the accent red.
- **Complexity figures**: one per case, Before → After, drawn in the page's palette, their lines with the drawings' gold halo (React SVG components, not images, so they follow the theme and the fonts).

## Drawings

Every drawing and picture on the site is 4 wide to 3 tall: a section card's case drawing in the product section, a project's picture, and any new one. A drawing takes another shape only when the owner asks for it, and its spec then says which. Two have their own shape already:

- Work's complexity figures: a wide drawing on desktop, and a narrower, taller one on a phone, each laid out for its width.
- The product section's demo video: a recording, not a drawing, 16 wide to 10 tall, and 4 wide to 5 tall on a phone.

## Principles

The owner's Principles, which every design is judged by, are in `design/design-language/principles.md`. The file is shared with the other projects (`AGENTS.md › Shared harness`).

## Motion

Motion is small and short.

### What moves on its own

- The fireworks in the background.
- Elsewhere, a part of the page moves only where its design calls for it, small and in one place. For example, the rainbow flows through About's raver, and the grey wash drifts through its critical thinker.
- The paper never moves.

### When it moves

- What moves on its own moves only while it is in the window and the reader is in the page's window.
- What moves on its own pauses where it is when it is scrolled away, or when the reader is in another window or app. It goes on from there once it is in view again and the reader is back.
- A drawing that moves plays at the screen's own rate. How it does so, and which motions its parts can play: `src/components/site/drawings/README.md › Drawings that move`.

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
