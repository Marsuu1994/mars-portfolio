# Drawings

Every drawing on the site lives here, whichever section shows it: a product case's drawing, a project's picture and a Work case's complexity figure. A section's content names a drawing by its key in `Drawing` (`src/content/drawings.ts`), and the section shows it with `DrawingFigure`, which finds the component that draws it.

How a drawing is drawn, its shape, its lines and its motion: `.claude/rules/project/drawings.md`.

## Where things are

- `DrawingFigure.tsx`: the one map from each `Drawing` key to its component.
- `DrawingFrame.tsx`: the SVG every still drawing is drawn in. It gives the drawing its label and makes it as tall as its canvas. A drawing that needs a second layout on a phone, such as Work's figures, passes it as `phone`.
- `MovingDrawingFrame.tsx`: where a drawing that moves is drawn: the playing drawing, a stack of layers as tall as its canvas, and its still frame, one SVG, shown in its place under reduced motion.
- `DrawingPlayer.tsx`: the client component around a drawing that moves, which turns its moving parts' motions into Web Animations and starts and pauses them, with no frame loop of its own. When a drawing plays and pauses is in its spec, in `design/specs/drawings/`.
- The drawings: one component a file, named for what it draws (`PortfolioDrawing.tsx`, `JarvisFigure.tsx`). A drawing with parts of its own, such as a drawing that moves, gets a folder named for it, holding the drawing, its parts, where they sit (`geometry.ts`) and, when it moves, when each part moves (`timeline.ts`).
- `common/`: what several drawings share, and the place to look first for a reusable element, such as an app icon or a pen. `movingDrawing.ts` holds what every drawing that moves shares: its playing and still kinds, and how its motions are written down. Its pieces are `DrawingLayer` (still parts), `MovingPart` and `MovingGroup` (moving parts, laid out and moved by `movingBox.ts`) and `WipeReveal` (words shown from left to right).
- `drawingProps.ts`: the props every drawing takes.
- `constants.ts`: fixed values the drawings use: the canvas sizes, how much of a moving drawing has to be in the window for it to play, and words a test checks too, such as BEFORE and AFTER, so the drawing and its test read the same string.

A drawing's words are part of the drawing, and stay in its file.
