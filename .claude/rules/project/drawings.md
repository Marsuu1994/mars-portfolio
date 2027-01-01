---
paths:
  - "src/components/site/drawings/**"
---

# Project drawings

How a drawing on this site is drawn. Which file holds what is in `src/components/site/drawings/README.md`. In this file, `common/` is `src/components/site/drawings/common/`.

## Shape

Every drawing and picture on the site is 4 wide to 3 tall: a section card's case drawing in the product section, a project's picture, and any new one. A drawing takes another shape only when the owner asks for it, and its spec then says which. Three have their own shape already:

- Work's complexity figures: a wide drawing on desktop, and a narrower, taller one on a phone, each laid out for its width.
- The product section's demo video: a recording, not a drawing, 16 wide to 10 tall, and 4 wide to 5 tall on a phone.
- The grid of lines tried for the gold halo (`› Lines`), `HaloTrialsDrawing`: as many rows as its cells need. A row has four cells on desktop and two on a phone.

## Words

A drawing's words are part of the drawing, and stay in its file.

## Drawings that move

A drawing that moves plays on the browser's compositor, at the screen's own rate, without the page's main thread:

- Its still parts are drawn in layers of SVG (`DrawingLayer`), each over the whole drawing.
- Each moving part is an HTML element laid over them (`MovingPart`), holding a small SVG of that part alone. It is moved only by `transform` and `opacity`: a move, a turn, a scale, a turn in depth or a fade. Nothing in it animates SVG attributes, a path's shape, a clip or a dash.
- Layers and parts stack in the order they are drawn, so a part can run under one layer and over another, as a signal runs under a gate.
- Parts that move together sit in a `MovingGroup`, which moves them all and each of which can move on its own besides.

## Lines

Every firm line in a drawing (`› What is a firm line`) carries the gold halo. The colours and the halo's values are in `design/design-language/themes.md › Drawing lines`. The owner checks how the lines look by eye on the preview, and no spec item or test does (`.claude/rules/common/specs.md › Displayed objects`).

### What is a firm line

- A firm line: a line, an outline or a small solid shape that would otherwise be in the page's ink.
- Not a firm line, and never with the halo (their colours: `design/design-language/themes.md › Drawing lines › Colours`):
  - words;
  - quiet lines and notes;
  - anything in the drawing's other colours: red, green, indigo, umber, an app icon, the paper and the wash.

### How a pen draws one

- Pen entry: `firmPen(paint, strokeWidth, shape)` in `common/firmLine.ts`, where:
  - `paint` holds the colour, `stroke-line` or `fill-line`, or `stroke-line-strong` or `fill-line-strong` where the shape would have been `--ink` rather than `--ink-soft`, with the shape's fill;
  - `strokeWidth` is the stroke's width in the drawing's units, 0 for a solid shape with no stroke, and the entry's classes hold no width of their own;
  - `shape` holds what the halo draws the same way as the shape: its dashes, its caps, its opacity.
- Drawing it: `Shape` (`common/Shape.tsx`). Its `as` prop names the SVG element to draw, such as `as="path"`, and its `pen` prop takes the entry. A firm entry can't be a `className`. The shared helpers (`drawRect`, `drawPath`) draw through `Shape` too. `Shape` draws any other pen entry as a plain shape with its classes.
- Where: the shared pens in `common/` (`figurePen.tsx`, `drawingPen.ts`) and a drawing's own pen.
- Held by: the ESLint rule `site/firm-pen` (`scripts/eslint/firmPen.mts`), which allows the firm colours only in `firmPen(...)`'s first argument.

### How the halo is drawn

- `Shape` draws each firm shape's halo itself, under the shape: eight strokes of the same shape in `--line-halo`. Each stroke is wider and fainter than the last, so the gold fades from the edge out.
- Strengths: the halo's reaches and strengths are in `firmLine.ts`. A thin line, a thick line (1.5 wide or more) and a filled shape each glow by their own strengths.
- Not a filter: WebKit keeps a picture of each filtered shape, so an SVG or CSS filter on each shape made the page run out of memory on an iPhone. The drawn halo costs about what the drawing does without it.
- Where it goes: `Shape` draws the halo on the shape itself, never on a group or the whole SVG, which would light the words in it too.

## Before you draw

1. Look in `common/` for what you can use: a pen, a logo, a persona.
2. When an element you are about to draw is already drawn in another drawing, move it into `common/` as an element of its own. Every drawing that shows it then uses that one. An element drawn only once stays in its drawing. Such elements include:
   - an app's or an AI provider's logo, such as Mars Workbench's or Claude's;
   - a persona, such as the user or the AI.
