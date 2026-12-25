# Design Language

The site's visual language: two themes over one variable contract, its type and its few motifs. The rules a design follows are in `.claude/rules/project/design.md`. Implemented in `src/app/globals.css`. The page it serves is the v1 mockup (`design/spike/archived/page-skeleton.md`), and the palette below is v1's.

The skeleton is set in Geist and Geist Mono throughout, section titles included, and so is the product section's text; each later section's fonts are decided when it is designed.

## Type

Which face is for what: `.claude/rules/project/design.md › Type`.

- **About's role words** have a face each, for those words alone: **Monocraft**, a programming font drawn from Minecraft's lettering (SIL Open Font License 1.1), cut down to the letters of "software engineer"; **Cormorant Garamond** italic 600 for "code artist"; and **Cinzel** 500, carved Roman capitals that draw lower case as small capitals (SIL Open Font License 1.1), cut down to the letters of "perfectionist". "pragmatic" and "critical thinker" are set in Geist. The punchline above them is the first text set in Source Serif 4, which comes with its optical sizes.
- **Where the faces live**: every face is a file in `public/fonts/`, beside its licence (each is the SIL Open Font License 1.1), loaded with `next/font/local`: the four site faces in `src/app/fonts.ts`; Monocraft, Cinzel, the seal's and a drawing's own faces next to the component that uses them. Each file holds only the letters the site sets in it: Latin, a single phrase, or the few words of one drawing.
- **The seal's characters**: 墨 and 纸 come from Noto Serif SC Black, cut down to those two characters.

## Motifs

- **The seal**: the page's signature, in the accent red.
- **Complexity figures**: one per case, Before → After, drawn in the page's palette, their lines with the drawings' gold halo (React SVG components, not images, so they follow the theme and the fonts).
