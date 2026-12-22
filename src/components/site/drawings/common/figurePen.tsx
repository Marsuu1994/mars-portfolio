import type {ReactNode} from 'react';
import {type Pen, firmPen} from './firmLine';
import {Shape} from './Shape';

/**
 * The pen the complexity figures are drawn with: the theme's variables,
 * Geist and Geist Mono. Indigo marks a direction, umber the messy side, and
 * everything else is ink: the words in the page's ink, the firm lines in the
 * line colour with the gold halo
 * (`src/components/site/drawings/README.md › Lines`). Each entry styles
 * one kind of SVG shape or word.
 */
export const PEN = {
  /** A label in the figure */
  word: 'font-sans text-[11px] fill-ink-soft',
  /** A label that heads something, such as a list */
  heading: 'font-sans text-[11px] font-semibold fill-ink',
  /** The figure's closing line: its heaviest words */
  caption: 'font-sans text-[12px] font-medium fill-ink',
  /** BEFORE, AFTER, WHO IT SERVES */
  tag: 'font-mono text-[9.5px] font-medium tracking-[0.08em] fill-ink-muted',
  /** A note set in mono */
  note: 'font-mono text-[10px] fill-ink-muted',
  /** A note on a direction */
  direction: 'font-mono text-[10px] fill-indigo',
  /** A question on the messy side */
  question: 'font-sans text-[12px] font-medium fill-umber',
  /** A word on a solid block */
  onSolid: 'font-sans text-[10.5px] font-medium fill-card',
  /** A box on the card's paper, with a firm outline */
  box: firmPen('fill-card stroke-line', 1),
  /** A box on the card's paper, with a quiet outline */
  quietBox: 'fill-card stroke-ink-faint stroke-1',
  /** A box with a quiet dashed outline: not done yet */
  dashedBox: 'fill-card stroke-ink-faint stroke-1 [stroke-dasharray:3_3]',
  solid: firmPen('fill-line stroke-none', 0),
  /** One of the nested layers on the messy side */
  nest: 'fill-none stroke-umber stroke-1 opacity-80',
  line: firmPen('fill-none stroke-line', 1.1),
  /** A tangled line on the messy side */
  mess: 'fill-none stroke-umber stroke-[1.1]',
  /** An arrow's stroke: the way things go */
  way: 'fill-none stroke-indigo stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]',
  wayDotted:
    'fill-none stroke-indigo stroke-[1.3] [stroke-dasharray:2_4] [stroke-linecap:round]',
  shell: firmPen('fill-none stroke-line', 1.6),
  /** A small service square */
  service: 'fill-wash stroke-ink-faint stroke-1',
};

type Anchor = 'start' | 'middle' | 'end';

/** A word or line of words, from `left`, on a baseline `top` down. */
export const drawText = (
  left: number,
  top: number,
  content: string,
  className = PEN.word,
  anchor: Anchor = 'start',
) => (
  <text className={className} x={left} y={top} textAnchor={anchor}>
    {content}
  </text>
);

/** Lines of words, one under the other, `step` apart, each anchored at `left` as `anchor` says. */
export const drawLines = (
  left: number,
  top: number,
  rows: readonly string[],
  className = PEN.word,
  step = 16,
  anchor: Anchor = 'start',
) => (
  <>
    {rows.map((row, index) => (
      <text
        key={row}
        className={className}
        x={left}
        y={top + index * step}
        textAnchor={anchor}
      >
        {row}
      </text>
    ))}
  </>
);

/** A rectangle with softly rounded corners. */
export const drawRect = (
  left: number,
  top: number,
  width: number,
  height: number,
  pen: Pen,
  radius = 2.5,
) => (
  <Shape
    as="rect"
    pen={pen}
    x={left}
    y={top}
    width={width}
    height={height}
    rx={radius}
  />
);

/** A box with a label in its middle. */
export const drawBox = (
  left: number,
  top: number,
  width: number,
  height: number,
  label: string,
  pen: Pen = PEN.box,
  labelClassName = PEN.word,
) => (
  <>
    {drawRect(left, top, width, height, pen)}
    {drawText(
      left + width / 2,
      top + height / 2 + 4,
      label,
      labelClassName,
      'middle',
    )}
  </>
);

export const drawPath = (pathData: string, pen: Pen = PEN.line) => (
  <Shape as="path" pen={pen} d={pathData} />
);

/** The way an arrow head points */
export enum HeadDirection {
  Right = 'right',
  Down = 'down',
  Up = 'up',
}

/** Where an arrow head's two strokes start, measured from its tip */
const HEAD_STROKES: Record<
  HeadDirection,
  readonly [number, number, number, number]
> = {
  [HeadDirection.Right]: [-6, -4, -6, 4],
  [HeadDirection.Down]: [-4, -6, 4, -6],
  [HeadDirection.Up]: [-4, 6, 4, 6],
};

/** An open arrow head whose tip is at `tipX`, `tipY`. */
export const drawHead = (
  tipX: number,
  tipY: number,
  direction: HeadDirection,
  pen: Pen = PEN.way,
) => {
  const [firstX, firstY, secondX, secondY] = HEAD_STROKES[direction];
  return drawPath(
    `M${tipX + firstX} ${tipY + firstY}L${tipX} ${tipY}L${tipX + secondX} ${tipY + secondY}`,
    pen,
  );
};

/** Moves what it holds by `dx`, `dy`. */
export const drawShifted = (dx: number, dy: number, children: ReactNode) => (
  <g transform={`translate(${dx} ${dy})`}>{children}</g>
);

/** The arrow from Before to After: to the right on desktop, at mid-height */
export const drawRightArrow = (fromX: number, toX: number) => (
  <>
    {drawPath(`M${fromX} 170H${toX}`, PEN.way)}
    {drawHead(toX, 170, HeadDirection.Right)}
  </>
);

/** The arrow from Before to After: down the middle on a phone */
export const drawDownArrow = (fromY: number, toY: number) => (
  <>
    {drawPath(`M${PHONE_MIDDLE} ${fromY}V${toY}`, PEN.way)}
    {drawHead(PHONE_MIDDLE, toY, HeadDirection.Down)}
  </>
);

/** A figure's desktop canvas, wider than it is tall */
export const FIGURE_CANVAS = {width: 640, height: 344} as const;

/** How wide a figure's phone layout is; each figure sets its own height */
export const PHONE_FIGURE_WIDTH = 320;

/** The vertical middle line of a figure's phone layout, on which its shapes and words are centred */
export const PHONE_MIDDLE = PHONE_FIGURE_WIDTH / 2;

/**
 * A figure's closing line, the heaviest words in it: on one line on
 * desktop, and broken after its first part on a phone.
 */
export type Caption = readonly [string, string];
