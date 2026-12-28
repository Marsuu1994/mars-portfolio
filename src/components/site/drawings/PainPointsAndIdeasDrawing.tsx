import {firmPen} from './common/firmLine';
import {Shape} from './common/Shape';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing is drawn with */
const PEN = {
  /** A sticky note: the card's paper in a firm line */
  note: firmPen('fill-card stroke-line', 1.2, '[stroke-linejoin:round]'),
  /** The title: the drawing's heaviest words */
  title: 'fill-ink font-sans text-[15px] font-semibold',
  /** A note's words */
  word: 'fill-ink-soft font-sans text-[13px]',
  /** A pain point's bolt, in red, and an idea's bulb, in indigo */
  bolt: 'fill-none stroke-accent stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]',
  bulb: 'fill-none stroke-indigo stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]',
  dot: 'fill-ink-soft stroke-none',
};

/** What a note holds, told by its icon */
enum NoteKind {
  PainPoint = 'pain-point',
  Idea = 'idea',
}

/** A sticky note: its top left corner, how far it leans, in degrees, and its two lines */
interface StickyNote {
  kind: NoteKind;
  left: number;
  top: number;
  lean: number;
  lines: readonly [string, string];
}

const NOTE = {width: 118, height: 100};

/** The notes, pain points and ideas mixed together */
const NOTES: readonly StickyNote[] = [
  {
    kind: NoteKind.PainPoint,
    left: 20,
    top: 62,
    lean: -3,
    lines: ['Never use', 'In Progress'],
  },
  {
    kind: NoteKind.Idea,
    left: 162,
    top: 54,
    lean: 2,
    lines: ['A mobile', 'version'],
  },
  {
    kind: NoteKind.PainPoint,
    left: 304,
    top: 64,
    lean: -2,
    lines: ['Task points', 'tell me nothing'],
  },
  {
    kind: NoteKind.Idea,
    left: 34,
    top: 186,
    lean: 2,
    lines: ['Projects and', 'one-offs'],
  },
  {
    kind: NoteKind.PainPoint,
    left: 172,
    top: 180,
    lean: -3,
    lines: ['Dragging is hard', 'on a phone'],
  },
  {
    kind: NoteKind.Idea,
    left: 308,
    top: 188,
    lean: 3,
    lines: ['Renovate the', 'progress bar'],
  },
];

/** The title's baseline, and the dots under the notes that say there are more */
const TITLE_Y = 34;
const MORE_DOTS = {y: 314, lefts: [213, 222, 231]};

/**
 * Six sticky notes, my pain points and my ideas mixed together, and three
 * dots for the rest. The title names both, each after its icon, so it says
 * what the icons on the notes mean. Drawn on the case drawing canvas in the
 * theme's variables.
 */
export const PainPointsAndIdeasDrawing = ({label}: DrawingProps) => {
  /** A note's icon, its middle at `middleX`, `middleY` */
  const renderIcon = (kind: NoteKind, middleX: number, middleY: number) => {
    switch (kind) {
      case NoteKind.PainPoint:
        return (
          <path
            className={PEN.bolt}
            d={`M${middleX + 2} ${middleY - 7}L${middleX - 4} ${middleY + 1}H${middleX + 3}L${middleX - 2} ${middleY + 7}`}
          />
        );
      case NoteKind.Idea:
        return (
          <path
            className={PEN.bulb}
            d={`M${middleX - 2.5} ${middleY + 3}C${middleX - 2.5} ${middleY + 1} ${middleX - 5} ${middleY} ${middleX - 5} ${middleY - 3}A5 5 0 0 1 ${middleX + 5} ${middleY - 3}C${middleX + 5} ${middleY} ${middleX + 2.5} ${middleY + 1} ${middleX + 2.5} ${middleY + 3}ZM${middleX - 2} ${middleY + 6}H${middleX + 2}`}
          />
        );
      default: {
        const unhandled: never = kind;
        return unhandled;
      }
    }
  };

  const renderNote = ({kind, left, top, lean, lines}: StickyNote) => (
    <g
      key={lines[0]}
      transform={`rotate(${lean} ${left + NOTE.width / 2} ${top + NOTE.height / 2})`}
    >
      <Shape as="rect" pen={PEN.note} x={left} y={top} {...NOTE} rx={2} />
      {renderIcon(kind, left + 17, top + 20)}
      {lines.map((line, index) => (
        <text
          key={line}
          className={PEN.word}
          x={left + 12}
          y={top + 56 + index * 17}
        >
          {line}
        </text>
      ))}
    </g>
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      {renderIcon(NoteKind.PainPoint, 131, TITLE_Y - 5.5)}
      <text className={PEN.title} x={142} y={TITLE_Y}>
        Pain points and
      </text>
      {renderIcon(NoteKind.Idea, 267, TITLE_Y - 4.5)}
      <text className={PEN.title} x={278} y={TITLE_Y}>
        ideas
      </text>
      {NOTES.map(renderNote)}
      {MORE_DOTS.lefts.map(left => (
        <circle
          key={left}
          className={PEN.dot}
          cx={left}
          cy={MORE_DOTS.y}
          r={1.8}
        />
      ))}
    </DrawingFrame>
  );
};
