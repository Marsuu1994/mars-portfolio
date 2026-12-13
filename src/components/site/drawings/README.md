# Drawings

Every drawing on the site lives here, whichever section shows it: a product case's drawing, a project's picture and a Work case's complexity figure. A section's content names a drawing by its key in `Drawing` (`src/content/drawings.ts`), and the section shows it with `DrawingFigure`, which finds the component that draws it. What a drawing's shape is, 4 wide to 3 tall unless the owner asks for another, is `design/design-language/README.md` › Drawings.

## Where things are

- `DrawingFigure.tsx`: the one map from each `Drawing` key to its component.
- `DrawingFrame.tsx`: the SVG every drawing is drawn in. It gives the drawing its label and makes it as tall as its canvas. A drawing that needs a second layout on a phone, such as Work's figures, passes it as `phone`; a drawing that moves passes its still frame as `still`, which shows in its place under reduced motion.
- `DrawingPlayer.tsx`: the client component around a drawing that moves. The drawing's SMIL animations (`animate`, `animateMotion`, `animateTransform`) wait to be started; the player plays them, looping, while half of the drawing is in the window, pauses them whenever less is, and keeps them still under reduced motion.
- `SketchFrame.tsx`: a placeholder sketch's frame, a `DrawingFrame` on the 400 by 300 sketch canvas, with the placeholder note in its corner.
- `final/`: the decided drawings, one component a file. A drawing moves in here once the owner decides it, and the placeholder it replaces is deleted. A drawing with parts of its own, such as a drawing that moves, gets a folder named for it, holding the drawing, its parts, where they sit (`geometry.ts`) and, when it moves, when each part moves (`timeline.ts`).
- The `*Sketch.tsx` files at the top: the placeholder sketches, until each is drawn.
- `common/`: what several drawings share, and the place to look first for a reusable element, such as an app icon or a pen. `movingDrawing.ts` holds what every drawing that moves shares: its playing and still kinds, and the SMIL timing of its animations.
- `drawingProps.ts`: the props every drawing takes.
- `constants.ts`: fixed values the drawings use: the canvas sizes, how much of a moving drawing has to be in the window for it to play, and words a test checks too, such as BEFORE and AFTER, so the drawing and its test read the same string.

A drawing's words are part of the drawing, and stay in its file.

## Lines

Every firm line in a drawing, an outline or a small solid shape that would otherwise be in the page's ink, is drawn in the line colour and carries the gold halo (`design/specs/common/drawing-lines.md`). The pens in `common/` (`figurePen.tsx`, `sketchStyles.ts`) and a drawing's own pen draw such a shape with `stroke-line` or `fill-line` (`-line-strong` where it would have been `--ink` rather than `--ink-soft`), and add `line-glow`, the utility in `globals.css` that puts the halo on that one shape. The halo always goes on the shape itself, never on a group or the whole SVG: a halo on a group would light the words in it too, and costs more to draw while the drawing moves. Words keep `--ink` and `--ink-soft`, and quiet lines and notes keep `--ink-muted` and `--ink-faint`, all without the halo. A new firm line takes the same two classes, as the pens' entries do. The colours and the halo's values are `design/design-language/themes.md` › Drawing lines.

## Before you draw

1. Look in `common/` for what you can use: a pen, a logo, a persona.
2. When an element you are about to draw is already drawn in another drawing, and this would make it the second or third time, move it into `common/` as an element of its own, and have every drawing that shows it use that one. An element drawn only once stays in its drawing. Such elements include:
   - an app's or an AI provider's logo, such as Mars Workbench's or Claude's;
   - a persona, such as the user or the AI.
