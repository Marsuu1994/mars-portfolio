/**
 * The pen a placeholder sketch is drawn with: the ink of the page, its firm
 * lines in the line colour with the gold halo (drawings README › Lines), flat
 * washes, the one red accent, and indigo and umber as small touches. Each
 * entry styles one kind of SVG shape.
 */
export const SKETCH = {
  /** A firm line */
  line: 'fill-none stroke-line stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round] line-glow',
  /** The finished drawings' line: thinner than the sketches', so a diagram reads light */
  fineLine:
    'fill-none stroke-line stroke-[0.9] [stroke-linecap:round] [stroke-linejoin:round] line-glow',
  /** The finished drawings' box or node: the card's paper in the fine line */
  fineBox: 'fill-card stroke-line stroke-[0.9] line-glow',
  /** The finished drawings' faint dotted thread, quieter than a dashed line */
  thread:
    'fill-none stroke-ink-faint stroke-[0.7] [stroke-linecap:round] [stroke-dasharray:2_3]',
  /** The card's paper, laid under a label or a node so the lines stop short of it */
  paper: 'fill-card stroke-none',
  /** A quiet line, behind the firm ones */
  quietLine: 'fill-none stroke-ink-faint stroke-1 [stroke-linecap:round]',
  /** Added to a line or an outline to dash it */
  dashed: '[stroke-dasharray:3_4]',
  /** A box on the card's paper, with a firm outline */
  box: 'fill-card stroke-line stroke-[1.3] line-glow',
  /** A box on the card's paper, with a quiet outline */
  quietBox: 'fill-card stroke-ink-faint stroke-1',
  wash: 'fill-wash stroke-none',
  solid: 'fill-line-strong stroke-none line-glow',
  /** A solid shape in the softer ink */
  softSolid: 'fill-line stroke-none line-glow',
  indigo: 'fill-indigo stroke-none',
  umber: 'fill-umber stroke-none',
  /** A pencil firework's rays, in indigo or in umber */
  indigoSpark: 'fill-none stroke-indigo stroke-[1.1] [stroke-linecap:round]',
  umberSpark: 'fill-none stroke-umber stroke-[1.1] [stroke-linecap:round]',
  accent: 'fill-accent stroke-none',
  accentLine: 'fill-none stroke-accent stroke-[1.6] [stroke-linecap:round]',
  /** The finished drawings' red line: a cross, a ray, a ring that lights */
  fineAccentLine: 'fill-none stroke-accent stroke-[1.2] [stroke-linecap:round]',
  /** A word inside the sketch */
  word: 'fill-ink-soft font-sans text-[12px]',
  /** A small label, set in mono */
  label: 'fill-ink-muted font-mono text-[9.5px] font-medium tracking-[0.08em]',
  /** An & set between two labels, or as a node of its own */
  ampersand: 'fill-ink font-mono text-[13px] font-medium',
  /** The note in the corner that says the sketch is a placeholder */
  note: 'fill-ink-faint font-mono text-[9px] tracking-[0.06em]',
  /** The question mark on an open path */
  question: 'fill-accent font-serif text-[22px] italic',
};

/** The way an arrow head points */
export enum ArrowHeadDirection {
  Right = 'right',
  Left = 'left',
  Down = 'down',
  Up = 'up',
}

/** Where an arrow head's two strokes start, measured from its tip */
const ARROW_HEAD_STROKES: Record<
  ArrowHeadDirection,
  readonly [number, number, number, number]
> = {
  [ArrowHeadDirection.Right]: [-6, -4, -6, 4],
  [ArrowHeadDirection.Left]: [6, -4, 6, 4],
  [ArrowHeadDirection.Down]: [-4, -6, 4, -6],
  [ArrowHeadDirection.Up]: [-4, 6, 4, 6],
};

/** The path of an arrow head whose tip is at `tipX`, `tipY`. */
export const arrowHeadPath = (
  tipX: number,
  tipY: number,
  direction: ArrowHeadDirection,
) => {
  const [firstX, firstY, secondX, secondY] = ARROW_HEAD_STROKES[direction];
  return `M${tipX + firstX} ${tipY + firstY}L${tipX} ${tipY}L${tipX + secondX} ${tipY + secondY}`;
};
