# Drawings

Every drawing on the site lives here, whichever section shows it: a product case's drawing, a project's picture and a Work case's complexity figure. A section's content names a drawing by its key in `Drawing` (`src/content/drawings.ts`), and the section shows it with `DrawingFigure`, which finds the component that draws it. What a drawing's shape is, 4 wide to 3 tall unless the owner asks for another, is `design/design-language/README.md` › Drawings.

## Where things are

- `DrawingFigure.tsx`: the one map from each `Drawing` key to its component.
- `DrawingFrame.tsx`: the SVG every drawing is drawn in. It gives the drawing its label and makes it as tall as its canvas. A drawing that needs a second layout on a phone, such as Work's figures, passes it as `phone`; a drawing that moves passes its still frame as `still`, which shows in its place under reduced motion.
- `DrawingPlayer.tsx`: the client component around a drawing that moves, which plays the drawing's SMIL animations (`animate`, `animateMotion`, `animateTransform`). When a drawing plays and pauses is in its spec, in `design/specs/drawings/`; how fast it draws, in the design language's Motion.
- The drawings: one component a file, named for what it draws (`PortfolioDrawing.tsx`, `JarvisFigure.tsx`). A drawing with parts of its own, such as a drawing that moves, gets a folder named for it, holding the drawing, its parts, where they sit (`geometry.ts`) and, when it moves, when each part moves (`timeline.ts`).
- `common/`: what several drawings share, and the place to look first for a reusable element, such as an app icon or a pen. `movingDrawing.ts` holds what every drawing that moves shares: its playing and still kinds, and the SMIL timing of its animations.
- `drawingProps.ts`: the props every drawing takes.
- `constants.ts`: fixed values the drawings use: the canvas sizes, how much of a moving drawing has to be in the window for it to play, how many frames a second it draws, and words a test checks too, such as BEFORE and AFTER, so the drawing and its test read the same string.

A drawing's words are part of the drawing, and stay in its file.

## Lines

Every firm line in a drawing carries the gold halo. The colours and the halo's values are in `design/design-language/themes.md` › Drawing lines. How the lines look is checked by eye on the preview, not by a spec item or a test (`design/specs/README.md` › Displayed objects).

### What is a firm line

- A firm line: a line, an outline or a small solid shape that would otherwise be in the page's ink.
- Not a firm line, and never with the halo:
  - words, which keep `--ink` and `--ink-soft`;
  - quiet lines and notes, which keep `--ink-muted` and `--ink-faint`;
  - anything in the drawing's other colours: red, green, indigo, umber, an app icon, the paper and the wash.

### How a pen draws one

- Colour: `stroke-line` or `fill-line`; `stroke-line-strong` or `fill-line-strong` where the shape would have been `--ink` rather than `--ink-soft`.
- Halo: `line-glow`, the utility in `globals.css` that puts the halo on that one shape.
- Where: the shared pens in `common/` (`figurePen.tsx`, `drawingPen.ts`) and a drawing's own pen. A new firm line takes the same two classes, as the pens' entries do.

### Where the halo goes

- On the shape itself, never on a group or the whole SVG:
  - a halo on a group would light the words in it too;
  - it costs more to draw while the drawing moves.

## Before you draw

1. Look in `common/` for what you can use: a pen, a logo, a persona.
2. When an element you are about to draw is already drawn in another drawing, and this would make it the second or third time, move it into `common/` as an element of its own, and have every drawing that shows it use that one. An element drawn only once stays in its drawing. Such elements include:
   - an app's or an AI provider's logo, such as Mars Workbench's or Claude's;
   - a persona, such as the user or the AI.
