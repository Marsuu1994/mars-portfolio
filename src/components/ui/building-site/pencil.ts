import {FULL_TURN, type Point, scatter} from './siteMaths';

/** The page's canvas draws the backdrop, and the worker's the parts that move */
export type SiteContext =
  CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** What the building site's colours are for; the page reads each from the theme (buildingSiteHost.ts) */
export enum SiteColour {
  Line = 'line',
  Ink = 'ink',
  Muted = 'muted',
  Faint = 'faint',
  Wash = 'wash',
  Card = 'card',
  Red = 'red',
  Gold = 'gold',
  Blue = 'blue',
  Halo = 'halo',
}

export interface SitePalette {
  colours: Record<SiteColour, string>;
  /** How strongly the gold halo shows around a firm line */
  haloOpacity: number;
}

/** How a pencil line looks; everything left out is a firm line's */
export interface LineLook {
  /** 0 draws no line, only the fill */
  width?: number;
  colour?: SiteColour;
  opacity?: number;
  /** Which way the hand wobbles: one seed always draws one line */
  seed?: number;
  /** How far the hand wobbles */
  wobble?: number;
  /** The gold around a firm line */
  hasHalo?: boolean;
  /** The fainter second pass beside the first */
  hasEcho?: boolean;
  /** Joins the last point to the first */
  isClosed?: boolean;
  fill?: SiteColour;
  fillOpacity?: number;
}

/** A line with no second pass, and one with no halo either */
export const SINGLE: LineLook = {hasEcho: false};
export const QUIET: LineLook = {hasHalo: false, hasEcho: false};

interface TextLook {
  /** A CSS font, such as `600 12px monospace` */
  font: string;
  colour?: SiteColour;
  align?: 'left' | 'center';
  letterSpacing?: number;
}

/** Where a part is drawn: its own (0, 0), how far it is turned, and its size, mirrored when `scaleX` is below 0 */
interface Placement {
  at: Point;
  turn?: number;
  scaleX?: number;
  scaleY?: number;
}

const HALO_EXTRA = {line: 3.4, circle: 3};
const ECHO = {opacity: 0.32, width: 0.6, wobble: 1.7, seedShift: 50};
/** A line this long or longer wobbles most */
const FULL_WOBBLE_LENGTH = 26;
const MAX_WOBBLE = 1.6;

/**
 * Draws on `context` the way the site's drawings do: pencil lines that bend a
 * little, each with a fainter pass beside it, the firm ones in a gold halo.
 */
export const createPencil = (
  context: SiteContext,
  {colours, haloOpacity}: SitePalette,
) => {
  /** Run `draw` at a share of the opacity set now. */
  const atOpacity = (share: number, draw: () => void) => {
    const {globalAlpha} = context;
    context.globalAlpha = globalAlpha * share;
    draw();
    context.globalAlpha = globalAlpha;
  };

  /** Add a line through `points` to the path, each stretch bent a little. */
  const trace = (
    points: readonly Point[],
    seed: number,
    wobble: number,
    isClosed: boolean,
  ) => {
    context.moveTo(...points[0]);
    const ends = isClosed ? [...points.slice(1), points[0]] : points.slice(1);
    ends.forEach(([endX, endY], index) => {
      const [startX, startY] = points[index];
      const acrossX = endX - startX;
      const acrossY = endY - startY;
      const length = Math.hypot(acrossX, acrossY) || 1;
      const bend =
        (scatter(seed * 7.3 + index + 1) - 0.5) *
        2 *
        wobble *
        Math.min(MAX_WOBBLE, length / FULL_WOBBLE_LENGTH);
      context.quadraticCurveTo(
        (startX + endX) / 2 - (acrossY / length) * bend,
        (startY + endY) / 2 + (acrossX / length) * bend,
        endX,
        endY,
      );
    });
  };

  /** Stroke the path as it stands, over its halo when it has one. */
  const strokePath = (
    width: number,
    colour: SiteColour,
    opacity: number,
    haloExtra: number | null,
  ) => {
    if (haloExtra !== null) {
      atOpacity(opacity * haloOpacity, () => {
        context.strokeStyle = colours[SiteColour.Halo];
        context.lineWidth = width + haloExtra;
        context.stroke();
      });
    }
    atOpacity(opacity, () => {
      context.strokeStyle = colours[colour];
      context.lineWidth = width;
      context.stroke();
    });
  };

  const fillPath = (fill: SiteColour, opacity: number) =>
    atOpacity(opacity, () => {
      context.fillStyle = colours[fill];
      context.fill();
    });

  const path = (
    points: readonly Point[],
    {
      width = 1.3,
      colour = SiteColour.Line,
      opacity = 1,
      seed = 1,
      wobble = 0.9,
      hasHalo = true,
      hasEcho = true,
      isClosed = false,
      fill,
      fillOpacity = 1,
    }: LineLook = {},
  ) => {
    context.lineCap = 'round';
    context.lineJoin = 'round';
    if (fill) {
      context.beginPath();
      trace(points, seed, wobble, true);
      fillPath(fill, fillOpacity);
    }
    if (width === 0) return;
    context.beginPath();
    trace(points, seed, wobble, isClosed);
    strokePath(width, colour, opacity, hasHalo ? HALO_EXTRA.line : null);
    if (!hasEcho) return;
    context.beginPath();
    trace(points, seed + ECHO.seedShift, wobble * ECHO.wobble, isClosed);
    strokePath(width * ECHO.width, colour, opacity * ECHO.opacity, null);
  };

  return {
    context,
    colours,
    haloOpacity,
    atOpacity,
    path,

    line: (from: Point, to: Point, look?: LineLook) => path([from, to], look),

    rect: (
      [left, top]: Point,
      width: number,
      height: number,
      look?: LineLook,
    ) =>
      path(
        [
          [left, top],
          [left + width, top],
          [left + width, top + height],
          [left, top + height],
        ],
        {isClosed: true, ...look},
      ),

    circle: (
      [centerX, centerY]: Point,
      radius: number,
      {
        width = 1.3,
        colour = SiteColour.Line,
        opacity = 1,
        hasHalo = true,
        fill,
        fillOpacity = 1,
      }: LineLook = {},
    ) => {
      context.beginPath();
      context.arc(centerX, centerY, radius, 0, FULL_TURN);
      if (fill) fillPath(fill, fillOpacity);
      if (width === 0) return;
      strokePath(width, colour, opacity, hasHalo ? HALO_EXTRA.circle : null);
    },

    text: (
      words: string,
      [atX, baseline]: Point,
      {
        font,
        colour = SiteColour.Ink,
        align = 'center',
        letterSpacing = 0,
      }: TextLook,
    ) => {
      context.font = font;
      context.textAlign = align;
      context.textBaseline = 'alphabetic';
      context.fillStyle = colours[colour];
      context.letterSpacing = `${letterSpacing}px`;
      // The space after the last letter counts as width, so centred words sit half of it off
      const shift = align === 'center' ? letterSpacing / 2 : 0;
      context.fillText(words, atX + shift, baseline);
      context.letterSpacing = '0px';
    },

    /** Draw a part in its own coordinates. */
    place: (
      {
        at: [originX, originY],
        turn = 0,
        scaleX = 1,
        scaleY = Math.abs(scaleX),
      }: Placement,
      draw: () => void,
    ) => {
      context.save();
      context.translate(originX, originY);
      context.rotate(turn);
      context.scale(scaleX, scaleY);
      draw();
      context.restore();
    },
  };
};

export type Pencil = ReturnType<typeof createPencil>;
