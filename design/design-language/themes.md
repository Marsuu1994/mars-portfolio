# Themes

The two themes' variables, what each is for, and how they are measured. Read it when you change a theme, a colour or `src/app/globals.css`; the rest of the visual language is in [README.md](./README.md).

## How a theme works

Two themes, **paper** (light) and **ink** (dark). One theme per page: it lives only on `<html data-theme>`, a `data-theme` scope is never nested, and with none the page follows the system. The seal in the header sets it for the rest of the visit; nothing remembers it. Both themes declare the same custom properties in `globals.css`, and so does the system-dark default; a new variable lands in all three in the same change, named by role (`npm run check:themes`). Colour is by role, never by palette: a title is `ink`, a note is `ink-muted`, a rule is `hairline`. A component that must look different in ink, such as the seal's character, uses the `ink:` variant, so the first paint is right before any script runs.

## Variables

| Variable | paper | contrast on sheet / desk | ink | contrast on sheet / desk | Role |
| --- | --- | --- | --- | --- | --- |
| `--desk` | `#ece8df` | — | `#1a1917` | — | the paper at the sides on desktop |
| `--sheet` | `#fbfaf6` | — | `#232220` | — | the paper the sections sit on; the whole page on a phone |
| `--desk-veil` | `#ece8df` at 74% | — | `#1a1917` at 74% | — | the header's see-through bar |
| `--sheet-shadow` | `rgba(40, 34, 26, 0.08)` | — | `rgba(0, 0, 0, 0.3)` | — | the soft shadow under the sheet |
| `--ink` | `#1b1a18` | 16.7 / 14.2 | `#ebe9e4` | 13.1 / 14.5 | titles, the current link |
| `--ink-muted` | `#6b665e` | 5.5 / 4.7 | `#9b968e` | 5.4 / 6.0 | links, notes, a hollow dot's ring |
| `--hairline` | `#1b1a18` at 12% | — | `#ebe9e4` at 12% | — | hairlines and the rail's track; never text |
| `--accent` | `#b3262a` | 6.2 / 5.3 | `#d8443f` | 3.6 / 4.0 | the red: the accent (Colour) |
| `--on-accent` | `#fbf8f2` | 6.1 on the red | `#160f0e` | 4.3 on the red | the seal's character |
| `--indigo` | `#3d5a6c` | 7.0 / 6.0 | `#9dbccd` | 8.0 / 8.8 | a figure's direction (not used yet) |
| `--umber` | `#8a5a3c` | 5.6 / 4.8 | `#d1a283` | 7.0 / 7.7 | the messy side of a figure (not used yet) |

Indigo and umber are the two tints of 浅绛, kept for the case figures. The red in ink is 3.6:1 on the sheet: the skeleton uses it only for dots, lines and fills, never text; when red becomes text, `#e8695a` (5.0:1) is the alternative to weigh.

The fireworks' colours are the one colour that doesn't come from these variables: each firework picks a random hue, drawn lighter in ink (`src/components/ui/fireworks/constants.ts`). They are the "small touch" the Colour rules allow.

## Contrast method & bars

Every palette value is measured: the WCAG contrast ratio of each colour on each paper. The ratio informs the choice and isn't a hard bar: text has to read comfortably on both papers, as the owner judges it, and 4.5:1 is the reference a colour below it is checked against. `--hairline` is never text. A palette change re-measures and updates the table above in the same change.

## Sync points

Changing a theme's colours touches, together: `src/app/globals.css` (both theme blocks and the system-dark default), the table above, and `src/app/icon.svg` (the seal's red).
