import {DRAWING_PEN} from './common/drawingPen';
import {firmPen} from './common/firmLine';
import {Shape} from './common/Shape';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the drawing pen */
const PEN = {
  /** The spec's page and the app: the card's paper in a firm line */
  sheet: firmPen('fill-card stroke-line', 1.2, '[stroke-linejoin:round]'),
  /** A line of prose on the page */
  prose: 'fill-none stroke-ink-faint stroke-[1.6] [stroke-linecap:round]',
  /** A line of text on a card in the app */
  cardText: 'fill-none stroke-ink-faint stroke-[1.3] [stroke-linecap:round]',
  thread:
    'fill-none stroke-ink-faint stroke-1 [stroke-linecap:round] [stroke-dasharray:2_3.5]',
  cross: 'fill-none stroke-accent stroke-[1.5] [stroke-linecap:round]',
  /** The words under the picture */
  closing: 'fill-ink font-sans text-[14px] font-semibold',
};

/** The page and the app, side by side */
const SHEET = {top: 76, width: 128, height: 182};
const SPEC_LEFT = 34;
const APP_LEFT = 282;
const NAME_Y = 64;
const CLOSING_Y = 296;

/** The prose: each line's height on the page and its length, three paragraphs of three */
const PROSE_LEFT = 50;
const PROSE_LINES: readonly {y: number; length: number}[] = [
  {y: 102, length: 88},
  {y: 116, length: 96},
  {y: 130, length: 62},
  {y: 154, length: 94},
  {y: 168, length: 80},
  {y: 182, length: 50},
  {y: 206, length: 96},
  {y: 220, length: 86},
  {y: 234, length: 40},
];

/** The app: a bar on top, then two columns of three cards */
const APP_INSET = 12;
const APP_BAR = {y: 96, width: 52, height: 7};
const CARD = {width: 48, height: 34, radius: 3};
const CARD_LEFTS = [0, 56];
const CARD_TOPS = [112, 156, 200];

/** The thread that lands: from a line of prose to the app */
const LANDED_THREAD = {fromY: 116, toY: 120};
/** The threads that break off, each at its cross, some way short of where the app starts */
const BROKEN_THREADS: readonly {fromY: number; toY: number; crossX: number}[] =
  [
    {fromY: 154, toY: 142, crossX: 216},
    {fromY: 168, toY: 186, crossX: 238},
    {fromY: 206, toY: 164, crossX: 206},
    {fromY: 234, toY: 232, crossX: 230},
  ];
/** Where every thread leaves the page */
const THREAD_LEFT = SPEC_LEFT + SHEET.width;
/** Half a cross's width */
const CROSS_ARM = 4;

/**
 * The prose spec beside the app it describes: of the threads from the page's
 * lines to the app, one lands and the rest break off at a red cross. Drawn on
 * the case drawing canvas in the theme's variables.
 */
export const SpecMismatchDrawing = ({label}: DrawingProps) => {
  const renderSheet = (left: number) => (
    <Shape
      as="rect"
      pen={PEN.sheet}
      x={left}
      y={SHEET.top}
      width={SHEET.width}
      height={SHEET.height}
      rx={4}
    />
  );

  const renderCard = (left: number, top: number) => (
    <g key={`${left}-${top}`}>
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={left}
        y={top}
        width={CARD.width}
        height={CARD.height}
        rx={CARD.radius}
      />
      <path
        className={PEN.cardText}
        d={`M${left + 7} ${top + 11}h28M${left + 7} ${top + 20}h16`}
      />
    </g>
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      <text className={DRAWING_PEN.label} x={SPEC_LEFT} y={NAME_Y}>
        THE SPEC
      </text>
      {renderSheet(SPEC_LEFT)}
      {PROSE_LINES.map(({y, length}) => (
        <path
          key={y}
          className={PEN.prose}
          d={`M${PROSE_LEFT} ${y}h${length}`}
        />
      ))}

      <text className={DRAWING_PEN.label} x={APP_LEFT} y={NAME_Y}>
        THE APP
      </text>
      {renderSheet(APP_LEFT)}
      <rect
        className={DRAWING_PEN.wash}
        x={APP_LEFT + APP_INSET}
        rx={2}
        {...APP_BAR}
      />
      {CARD_LEFTS.flatMap(left =>
        CARD_TOPS.map(top => renderCard(APP_LEFT + APP_INSET + left, top)),
      )}

      <path
        className={PEN.thread}
        d={`M${THREAD_LEFT} ${LANDED_THREAD.fromY}C205 ${LANDED_THREAD.fromY} 235 ${LANDED_THREAD.toY} ${APP_LEFT} ${LANDED_THREAD.toY}`}
      />
      {BROKEN_THREADS.map(({fromY, toY, crossX}) => (
        <g key={fromY}>
          {/* Up to the cross, then on from beyond it, a little lower */}
          <path
            className={PEN.thread}
            d={`M${THREAD_LEFT} ${fromY}C185 ${fromY} 196 ${toY} ${crossX - 8} ${toY}M${crossX + 14} ${toY + 9}H${APP_LEFT}`}
          />
          <path
            className={PEN.cross}
            d={`M${crossX - CROSS_ARM} ${toY - CROSS_ARM}L${crossX + CROSS_ARM} ${toY + CROSS_ARM}M${crossX + CROSS_ARM} ${toY - CROSS_ARM}L${crossX - CROSS_ARM} ${toY + CROSS_ARM}`}
          />
        </g>
      ))}

      <text
        className={PEN.closing}
        x={CASE_DRAWING_CANVAS.width / 2}
        y={CLOSING_Y}
        textAnchor="middle"
      >
        About 40 places where the two didn’t match
      </text>
    </DrawingFrame>
  );
};
