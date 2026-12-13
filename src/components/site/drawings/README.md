# Drawings

Every drawing on the site lives here, whichever section shows it: a product case's drawing, a project's picture and a Work case's complexity figure. A section's content names a drawing by its key in `Drawing` (`src/content/drawings.ts`), and the section shows it with `DrawingFigure`, which finds the component that draws it. What a drawing's shape is, 4 wide to 3 tall unless the owner asks for another, is `design/design-language/README.md` › Drawings.

## Where things are

- `DrawingFigure.tsx`: the one map from each `Drawing` key to its component.
- `DrawingFrame.tsx`: the SVG every drawing is drawn in. It gives the drawing its label and makes it as tall as its canvas. A drawing that needs a second layout on a phone, such as Work's figures, passes it as `phone`.
- `SketchFrame.tsx`: a placeholder sketch's frame, a `DrawingFrame` on the 400 by 300 sketch canvas, with the placeholder note in its corner.
- `final/`: the decided drawings, one component a file. A drawing moves in here once the owner decides it, and the placeholder it replaces is deleted. Where a drawing's own faces live is `design/design-language/README.md` › Type. A drawing that shows a photo or a painting, such as Diary to Paint's, takes it from `public/` and draws it as an SVG `<image>` whose address comes from Next's `getImageProps`, so it goes through the image optimizer.
- The `*Sketch.tsx` files at the top: the placeholder sketches, until each is drawn.
- `common/`: what several drawings share, and the place to look first for a reusable element, such as an app icon or a pen.
- `drawingProps.ts`: the props every drawing takes.
- `constants.ts`: fixed values the drawings use: the canvas sizes, a photo's address and size, and words a test checks too, such as BEFORE and AFTER, so the drawing and its test read the same string.

A drawing's words are part of the drawing, and stay in its file.

## Before you draw

1. Look in `common/` for what you can use: a pen, a logo, a persona.
2. When an element you are about to draw is already drawn in another drawing, and this would make it the second or third time, move it into `common/` as an element of its own, and have every drawing that shows it use that one. An element drawn only once stays in its drawing. Such elements include:
   - an app's or an AI provider's logo, such as Mars Workbench's or Claude's;
   - a persona, such as the user or the AI.
