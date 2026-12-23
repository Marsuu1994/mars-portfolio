# Themes

The two themes' variables, what each is for, and how they are measured. Read it when you change a theme, a colour or `src/app/globals.css`; the rest of the visual language is in `design/design-language/README.md`.

## How a theme works

There are two themes, **paper** (light) and **ink** (dark). How a page shows them:

- A page has one theme: it lives only on `<html data-theme>`, a `data-theme` scope is never nested, and with none the page follows the system.
- The seal in the header sets the theme, and the tab keeps it as `design/specs/common/page-skeleton.md › ST-4` says.
- Both themes declare the same custom properties in `globals.css`, and so does the system-dark default; a new variable lands in all three in the same change, named by role (`npm run check:themes`).
- Colour is by role, never by palette: a title is `ink`, a note is `ink-muted`, a rule is `hairline`.
- A component that must look different in ink, such as the seal's character, uses the `ink:` variant, so the first paint is right before React's scripts run.

## Variables

| Variable | paper | contrast on sheet / desk | ink | contrast on sheet / desk | Role |
| --- | --- | --- | --- | --- | --- |
| `--desk` | `#ece8df` | — | `#1a1917` | — | the paper at the sides on desktop |
| `--sheet` | `#fbfaf6` | — | `#232220` | — | the paper the sections sit on; the whole page on a phone |
| `--card` | `#fdfcf9` | — | `#262523` | — | the paper of a card on the sheet |
| `--desk-veil` | `#ece8df` at 74% | — | `#1a1917` at 74% | — | the header's see-through bar |
| `--sheet-shadow` | `rgba(40, 34, 26, 0.08)` | — | `rgba(0, 0, 0, 0.3)` | — | the soft shadow under the sheet |
| `--ink` | `#1b1a18` | 16.7 / 14.2 | `#ebe9e4` | 13.1 / 14.5 | titles, the current link |
| `--ink-soft` | `#3d3b37` | 10.7 / 9.1 | `#cfccc5` | 9.9 / 11.0 | a card's name on its seal strip, its arrows, a figure's words |
| `--ink-muted` | `#6b665e` | 5.5 / 4.7 | `#9b968e` | 5.4 / 6.0 | links, notes, a hollow dot's ring, a patch of the grey wash through About's critical thinker |
| `--ink-faint` | `#a9a49b` | 2.4 / 2.0 | `#5f5c57` | 2.4 / 2.6 | a figure's quiet lines, and the bars between About's role words; never text that has to be read, except as two soft patches of the grey wash, which fade critical thinker's ink letters in places but leave them readable |
| `--line` | `#45392a` | 10.7 / 9.2 | `#f5eedb` | 13.7 / 15.2 | a drawing's firm lines, outlines and solid shapes: the `--ink-soft` layer of a drawing (`› Drawing lines`) |
| `--line-strong` | `#3a3020` | 12.4 / 10.6 | `#f5eedb` | 13.7 / 15.2 | the same, in the `--ink` layer of a drawing: a little darker in paper, the same white gold in ink |
| `--line-halo` | `#d6b260` | — | `#e6cc8a` | — | the gold of the halo around a drawing's firm lines (`› The halo`); never a line or text |
| `--wash` | `#e3dfd6` | — | `#33312e` | — | a figure's flat fills |
| `--hairline` | `#1b1a18` at 12% | — | `#ebe9e4` at 12% | — | hairlines and the rail's track; never text |
| `--tint` | `#1b1a18` at 7% | — | `#ebe9e4` at 9% | — | the darkening of a strip that is pointed at |
| `--accent` | `#b3262a` | 6.2 / 5.3 | `#d8443f` | 3.6 / 4.0 | the red: the accent (`design/design-language/README.md › Colour`), and, at 50%, the guide lines under About's perfectionist |
| `--accent-text` | `#b3262a` | 6.2 / 5.3 | `#e8695a` | 5.0 / 5.5 | red text, such as View more: the red in paper, a lighter one in ink |
| `--on-accent` | `#fbf8f2` | 6.1 on the red | `#160f0e` | 4.3 on the red | the seal's character |
| `--pass` | `#23803d` | 4.8 / 4.1 | `#69db7c` | 9.1 / 10.1 | the green of a test that passed: the open locks in the Spec-Bound Autonomy drawing, and PROD's ring when the build ships |
| `--indigo` | `#3d5a6c` | 7.0 / 6.0 | `#9dbccd` | 8.0 / 8.8 | a figure's direction: the Work figures' arrows |
| `--umber` | `#8a5a3c` | 5.6 / 4.8 | `#d1a283` | 7.0 / 7.7 | the messy side of a figure: the Work figures' tangles and nests |
| `--gold-dark` | `#6b4e0e` | 7.4 / 6.3 | `#c49a3c` | 6.1 / 6.7 | the ends of About's gold, on code artist |
| `--gold` | `#7a5a12` | 6.1 / 5.2 | `#d9b456` | 8.0 / 8.9 | the gold between its ends and its light |
| `--gold-light` | `#8f6d16` | 4.6 / 3.9 | `#f1d993` | 11.4 / 12.6 | the light in the middle of the gold |
| `--rainbow-pink` | `#d6336c` | 4.4 / 3.8 | `#ff6b9a` | 5.9 / 6.5 | the rainbow through About's raver, from pink… |
| `--rainbow-orange` | `#c94f0a` | 4.4 / 3.7 | `#ff9a4d` | 7.6 / 8.4 | …orange… |
| `--rainbow-yellow` | `#a87400` | 3.9 / 3.3 | `#ffd43b` | 11.2 / 12.3 | …yellow… |
| `--rainbow-green` | `#23803d` | 4.8 / 4.1 | `#69db7c` | 9.1 / 10.1 | …green… |
| `--rainbow-blue` | `#1c7ed6` | 4.0 / 3.4 | `#4dabf7` | 6.4 / 7.1 | …blue… |
| `--rainbow-violet` | `#7048e8` | 5.3 / 4.5 | `#b197fc` | 6.6 / 7.3 | …to violet |

Indigo and umber are the two tints of 浅绛, used by the Work section's complexity figures. The red in ink, `--accent`, is 3.6:1 on the sheet, and 3.5:1 on a card: it is only for dots, lines and fills, never text. Red text, such as a display box's View more at 12px, is `--accent-text`: the same red in paper, and in ink `#e8695a`, the same red made lighter, at 5.0:1 on the sheet and 4.8:1 on a card. On a card, `--ink` is 17.0:1 in paper and 12.6:1 in ink, `--ink-soft` 10.9:1 and 9.6:1, and `--ink-muted` 5.6:1 and 5.2:1.

The gold and the rainbow are About's two touches of colour, on its role words only (perfectionist's guide lines are the accent's red, faded, not a colour of their own), which the Colour rules allow ("details may be refined, such as the role words in About"). Both show only through the letters, in gradients (`text-gold`, `text-rainbow` in `globals.css`). In paper they are darker than the v1 mockup drew them, so that each reads at 3.9:1 or more on the sheet; in ink they are v1's.

## Colours outside the variables

Three things take colours that don't come from these variables:

- The fireworks: each firework picks a random hue, drawn lighter in ink (`src/components/ui/fireworks/constants.ts`). They are the "small touch" the Colour rules allow.
- The Play and Replay buttons over the Mars Workbench demo video: a video looks the same in both themes, so the buttons over it do too. They are a dark veil, `rgba(20, 18, 16, 0.62)` and `0.8` when pointed at, with white words. They are declared once in `globals.css`'s `@theme` (`video-veil`, `video-veil-strong`, `on-video`), not in each theme.
- The logos the Work section names: WePay's, in its blue, green and grey, and Chase's octagon, in its blue. A company's logo keeps the company's own colours in both themes. They are declared once in `globals.css`'s `@theme` (`wepay-blue`, `wepay-green`, `wepay-grey`, `chase-blue`).

## Drawing lines

A firm line is a line, an outline or a solid shape in a drawing that isn't a word.

### Colours

- Firm lines: `--line`, or `--line-strong` where the drawing drew them in `--ink`.
- Words: `--ink` and `--ink-soft`, so they neither change nor glow.
- Quiet lines: `--ink-muted` and `--ink-faint`.

### The halo

- What it looks like: the gold of `--line-halo` fading from the line's edge out, as two CSS `drop-shadow()`s blurred by 1.2 and 3.5 in the drawing's units would draw it, the first at 50% in paper and 55% in ink, the second at 22% in paper and 18% in ink.
- How it is drawn: eight strokes of `--line-halo` under each firm line, each wider and fainter than the last. A filter would draw it too, but it ran an iPhone out of memory (`src/components/site/drawings/README.md › Lines`).
- Where it goes: on each firm line, never on a group or the whole drawing, which would make the words glow too.
- How it scales: its reach is in the drawing's own units, so the halo grows and shrinks with the drawing.

### In each theme

- Ink: the line is white gold, and the gold is only in its halo.
- Paper: the line is a warm ink with a fainter gold halo, since the same light on pale paper would only blur the line.

### Contrast on a card

- `--line`: 13.2:1 in ink, 10.9:1 in paper.
- `--line-strong`: 12.6:1 in paper.

## Contrast method & bars

Every palette value is measured: the WCAG contrast ratio of each colour on each paper. The ratio informs the choice and isn't a hard bar: text has to read comfortably on both papers, as the owner judges it, and 4.5:1 is the reference a colour below it is checked against. `--hairline` is never text. A palette change re-measures and updates the table above in the same change.

## Sync points

Changing a theme's colours touches, together: `src/app/globals.css` (both theme blocks and the system-dark default), the table above, and `src/app/icon.svg` (the seal's red).
