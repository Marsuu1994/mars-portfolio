import {SketchFrame} from './SketchFrame';
import type {DrawingProps} from './drawingProps';
import {SKETCH} from './common/sketchStyles';
import {drawLabel, drawPath, drawRect} from './common/projectPen';

/** Where a shelf's first card stands, and the room between two cards */
const SHELF_LEFT = 56;
const CARD_GAP = 3;

interface Shelf {
  /** Where the cards stand */
  bottom: number;
  /** Each card's width, left to right */
  widths: readonly number[];
  /** The cards' heights, repeating along the shelf */
  heights: readonly number[];
  /** The place a card was pulled out of, if any */
  gap?: number;
}

const SHELVES: readonly Shelf[] = [
  {
    bottom: 150,
    widths: [
      14, 12, 16, 12, 10, 14, 12, 16, 13, 11, 15, 12, 14, 10, 16, 12, 14, 12,
      15,
    ],
    heights: [58, 66, 52, 70, 62, 56, 68, 60],
    gap: 8,
  },
  {
    bottom: 240,
    widths: [
      12, 16, 10, 14, 13, 15, 11, 16, 12, 14, 10, 13, 16, 12, 14, 11, 15, 13,
      12,
    ],
    heights: [64, 54, 70, 60, 66, 52, 62],
  },
];

/** A shelf of cards standing side by side: every third one washed, the pulled one's place dashed. */
const drawShelf = ({bottom, widths, heights, gap}: Shelf) =>
  widths.map((width, index) => {
    const left =
      SHELF_LEFT +
      widths.slice(0, index).reduce((sum, before) => sum + before, 0) +
      index * CARD_GAP;
    const height = heights[index % heights.length];
    const className =
      index === gap
        ? `${SKETCH.quietLine} ${SKETCH.dashed}`
        : index % 3 === 1
          ? SKETCH.wash
          : SKETCH.quietBox;
    return (
      <g key={left}>
        {drawRect(left, bottom - height, width, height, className, 1)}
      </g>
    );
  });

/** Concept sketch: a shelf of ideas, one card pulled out. */
export const IdeaLibrarySketch = ({label}: DrawingProps) => (
  <SketchFrame label={label}>
    {drawLabel(52, 52, 'IDEAS')}
    {/* The bookcase and its two shelves */}
    {drawPath('M48 60H352M48 60V240M352 60V240', SKETCH.quietLine)}
    {drawPath('M48 150H352M48 240H352')}
    {SHELVES.map(shelf => (
      <g key={shelf.bottom}>{drawShelf(shelf)}</g>
    ))}
    {/* The card pulled out of its gap, tilted, with its number and notes */}
    {drawPath('M200 88Q206 70 222 66', `${SKETCH.quietLine} ${SKETCH.dashed}`)}
    <g transform="rotate(-6 278 100)">
      {drawRect(220, 58, 128, 82, SKETCH.box)}
      {drawLabel(232, 78, 'NO. 042')}
      {drawPath('M232 96H332M232 110H320M232 124H296', SKETCH.quietLine)}
    </g>
  </SketchFrame>
);
