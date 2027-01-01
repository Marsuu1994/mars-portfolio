/**
 * How a drawing's firm lines are drawn, with their gold halo
 * (`.claude/rules/project/drawings.md › Lines`). A firm line's pen entry is a `FirmPen`, made with
 * `firmPen`; `Shape` draws it, the halo first and the shape over it. A
 * `FirmPen` isn't a string, so it can't be given as a `className`, and
 * `Shape` is the one place that reads its paint.
 */

/** The kinds of firm shape, which glow by strengths of their own */
export enum HaloKind {
  /** A line under 1.5 wide, or an outline with no fill */
  ThinLine = 'thin-line',
  /** A line 1.5 wide or more */
  ThickLine = 'thick-line',
  /** A filled shape, outlined or not: its whole area glows */
  Filled = 'filled',
}

/** A pen entry for a firm line, an outline or a solid shape, which carries the halo */
export interface FirmPen {
  /** Its fill and its stroke colour, such as `fill-card stroke-line` */
  paint: string;
  /** Its stroke's width, in the drawing's units; 0 for a solid shape with no stroke */
  strokeWidth: number;
  /** How its halo glows */
  kind: HaloKind;
  /** What its halo draws the same way as the shape: its dashes, its caps, its opacity */
  shape: string;
}

/** A pen entry: a firm one, or the classes of any other shape or word */
export type Pen = string | FirmPen;

/** The class that leaves a shape unfilled */
const NO_FILL_CLASS = 'fill-none';

/** From this stroke width on, a line glows as a thick one */
const THICK_LINE_WIDTH = 1.5;

/** How a firm shape glows: by whether its paint fills it, and else by its stroke's width */
const haloKindOf = (paint: string, strokeWidth: number) => {
  if (!paint.split(' ').includes(NO_FILL_CLASS)) return HaloKind.Filled;
  return strokeWidth >= THICK_LINE_WIDTH
    ? HaloKind.ThickLine
    : HaloKind.ThinLine;
};

/**
 * A firm pen entry: the shape's paint, which must hold the firm line's
 * colour (`stroke-line`, `fill-line` or their `-strong` forms, and only here:
 * the site's ESLint rule `firm-pen` holds every use of them to this call),
 * its stroke's width, and the classes its halo shares with it.
 */
export const firmPen = (
  paint: string,
  strokeWidth: number,
  shape = '',
): FirmPen => ({
  paint,
  strokeWidth,
  kind: haloKindOf(paint, strokeWidth),
  shape,
});

/**
 * The halo is drawn as eight strokes of the halo's gold under the shape,
 * each reaching this far past the shape's edge, in the drawing's units, so
 * the halo grows and shrinks with the drawing.
 */
const HALO_REACHES = [0.25, 0.6, 1, 1.5, 2.2, 3, 4.2, 6] as const;

/**
 * How strongly each of the eight strokes is drawn, by the kind of shape:
 * together they fade from the edge out as the blurred gold of two CSS
 * `drop-shadow()`s did (1.2 and 3.5 in the drawing's units, in
 * `design/design-language/themes.md › Drawing lines`). A filled shape glows
 * more than a thin line, since a blur of its whole area is brighter at its
 * edge.
 */
const HALO_OPACITIES: Record<HaloKind, readonly number[]> = {
  [HaloKind.ThinLine]: [0.025, 0.035, 0.039, 0.038, 0.024, 0.012, 0.008, 0.009],
  [HaloKind.ThickLine]: [
    0.053, 0.061, 0.059, 0.051, 0.031, 0.016, 0.012, 0.013,
  ],
  [HaloKind.Filled]: [0.07, 0.075, 0.069, 0.06, 0.039, 0.024, 0.018, 0.017],
};

/** One of the halo's strokes: how wide it is drawn, and how strongly */
export interface HaloStroke {
  strokeWidth: number;
  opacity: number;
}

/** How much further and more strongly than usual a shape glows: 1 is as every firm line does */
export interface Glow {
  reach: number;
  strength: number;
}

const USUAL_GLOW: Glow = {reach: 1, strength: 1};

/** The strokes that draw a firm pen's halo, from the widest and faintest in */
export const haloStrokes = (
  {strokeWidth, kind}: FirmPen,
  {reach: reachScale, strength}: Glow = USUAL_GLOW,
): HaloStroke[] => {
  const opacities = HALO_OPACITIES[kind];
  return HALO_REACHES.map((reach, index) => ({
    strokeWidth: strokeWidth + 2 * reach * reachScale,
    opacity: opacities[index] * strength,
  })).reverse();
};

/** What every stroke of a halo is drawn with: the halo's gold, round at its ends and corners */
export const HALO_STROKE_CLASS =
  'fill-none stroke-line-halo [stroke-linecap:round] [stroke-linejoin:round]';
