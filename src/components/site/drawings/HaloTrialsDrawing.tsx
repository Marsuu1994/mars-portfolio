import {firmPen, haloStrokes} from './common/firmLine';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** The two papers the lines were tried on, in their own colours: the drawing is a record, so it looks the same in both themes */
const INK_PAPER = {card: '#262523', quiet: '#5f5c57', word: '#9b968e'};
const WHITE_PAPER = {card: '#fdfcf9', quiet: '#a9a49b', word: '#6b665e'};

interface Halo {
  colour: string;
  strength: number;
}

/** A line tried for the drawings */
interface Trial {
  name: string;
  paper: typeof INK_PAPER;
  line: string;
  /** Its halo's colour and how strongly it glowed, if it had one */
  halo?: Halo;
  /** Whether it is the one its theme's drawings have now */
  chosen?: boolean;
}

/** The halo the text cursor lent: cold at the top, warm at the foot */
const CURSOR_HALO = 'cursor';

const TRIALS: readonly Trial[] = [
  {name: 'The original', paper: INK_PAPER, line: '#cfccc5'},
  {
    name: 'Pale gold',
    paper: INK_PAPER,
    line: '#f1d993',
    halo: {colour: '#f1d993', strength: 1.5},
  },
  {
    name: 'Champagne',
    paper: INK_PAPER,
    line: '#ecdcb0',
    halo: {colour: '#ecdcb0', strength: 1.5},
  },
  {
    name: 'Warm gold',
    paper: INK_PAPER,
    line: '#e3c374',
    halo: {colour: '#e3c374', strength: 1.5},
  },
  {
    name: 'Warm white',
    paper: INK_PAPER,
    line: '#f7f3ea',
    halo: {colour: '#e8d29a', strength: 1},
  },
  {
    name: 'White gold',
    paper: INK_PAPER,
    line: '#f5eedb',
    halo: {colour: '#e6cc8a', strength: 1},
    chosen: true,
  },
  {
    name: 'Pale champagne',
    paper: INK_PAPER,
    line: '#f1e7cc',
    halo: {colour: '#e2c47c', strength: 1},
  },
  {
    name: 'The text cursor',
    paper: INK_PAPER,
    line: '#ffffff',
    halo: {colour: CURSOR_HALO, strength: 2.4},
  },
  {name: 'The original', paper: WHITE_PAPER, line: '#3d3b37'},
  {name: 'Warm ink', paper: WHITE_PAPER, line: '#45392a'},
  {
    name: 'Warm ink, gold halo',
    paper: WHITE_PAPER,
    line: '#45392a',
    halo: {colour: '#d6b260', strength: 1},
    chosen: true,
  },
  {name: 'Antique gold', paper: WHITE_PAPER, line: '#866c36'},
];

/** The small house every line draws, with a sun and two lines of water, 120 wide and 90 tall */
const SUN = 'M104 28a12 12 0 1 1 -24 0a12 12 0 1 1 24 0';
const MOTIF = [
  SUN,
  'M24 68V35M68 68V35',
  'M18 39L46 16L74 39',
  'M58 25V14H64V31',
  'M70 75H102M76 81H96',
];
const MOTIF_WIDTH = 120;
const GROUND = 'M10 68H110';
const LINE_WIDTH = 1.3;
/** The pens the halo's strokes are worked out for: a line, and the sun, a filled shape */
const LINE_PEN = firmPen('fill-none', LINE_WIDTH);
const SUN_PEN = firmPen('fill-card', LINE_WIDTH);

/** A cell's size and the room in it, on the drawing's tray */
const CELL = {width: 152, height: 132, padding: 6, nameBaseline: 124};
const GAP = 16;
const TRAY_PADDING = 12;
/** The dashed red frame around a chosen cell, this far outside it */
const FRAME_OFFSET = 5;

const PEN = {
  name: 'font-mono text-[11px] font-medium [text-anchor:middle]',
  tray: 'fill-wash stroke-none',
  frame: 'fill-none stroke-accent stroke-2 [stroke-dasharray:6_4]',
  line: '[stroke-linecap:round] [stroke-linejoin:round]',
};

/** The tray's size with `columns` cells to a row */
const traySize = (columns: number) => {
  const rows = TRIALS.length / columns;
  return {
    width: TRAY_PADDING * 2 + CELL.width * columns + GAP * (columns - 1),
    height: TRAY_PADDING * 2 + CELL.height * rows + GAP * (rows - 1),
  };
};

/** One path's halo */
const renderHalo = (path: string, {colour, strength}: Halo, id: string) =>
  haloStrokes(path === SUN ? SUN_PEN : LINE_PEN, {reach: 1, strength}).map(
    ({strokeWidth, opacity}) => (
      <path
        key={strokeWidth}
        d={path}
        fill="none"
        stroke={colour === CURSOR_HALO ? `url(#${id})` : colour}
        strokeWidth={strokeWidth}
        strokeOpacity={opacity}
      />
    ),
  );

/** One path of the motif in a trial's line, its halo under it */
const renderLine = (
  path: string,
  {line, halo, paper: {card}}: Trial,
  id: string,
) => (
  <g key={path} className={PEN.line}>
    {halo && renderHalo(path, halo, id)}
    <path
      d={path}
      fill={path === SUN ? card : 'none'}
      stroke={line}
      strokeWidth={LINE_WIDTH}
    />
  </g>
);

/** Every trial, `columns` to a row; `id` names this layout's own copy of the cursor's halo */
const renderTray = (columns: number, id: string) => (
  <>
    <defs>
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1={0}
        y1={14}
        x2={0}
        y2={74}
      >
        <stop offset={0} stopColor="#a8ecff" />
        <stop offset={0.55} stopColor="#fff" />
        <stop offset={1} stopColor="#f0cf85" />
      </linearGradient>
    </defs>
    <rect {...traySize(columns)} className={PEN.tray} />
    {TRIALS.map((trial, index) => {
      const {
        name,
        paper: {card, quiet, word},
        chosen,
      } = trial;
      const left = TRAY_PADDING + (index % columns) * (CELL.width + GAP);
      const top =
        TRAY_PADDING + Math.floor(index / columns) * (CELL.height + GAP);
      const scale = (CELL.width - CELL.padding * 2) / MOTIF_WIDTH;
      return (
        <g key={`${card} ${name}`} transform={`translate(${left} ${top})`}>
          <rect width={CELL.width} height={CELL.height} rx={3} fill={card} />
          <g
            transform={`translate(${CELL.padding} ${CELL.padding}) scale(${scale})`}
          >
            <path d={GROUND} stroke={quiet} />
            {MOTIF.map(path => renderLine(path, trial, id))}
          </g>
          <text
            x={CELL.width / 2}
            y={CELL.nameBaseline}
            fill={word}
            className={PEN.name}
          >
            {name}
          </text>
          {chosen && (
            <rect
              x={-FRAME_OFFSET}
              y={-FRAME_OFFSET}
              width={CELL.width + FRAME_OFFSET * 2}
              height={CELL.height + FRAME_OFFSET * 2}
              rx={6}
              className={PEN.frame}
            />
          )}
        </g>
      );
    })}
  </>
);

const DESKTOP_COLUMNS = 4;
const PHONE_COLUMNS = 2;

/**
 * Every line tried for the drawings, each drawing the same small house: on
 * the ink theme's paper, then on the white one's. The two chosen ones have a
 * dashed red frame. Four to a row on desktop, two on a phone.
 */
export const HaloTrialsDrawing = ({label}: DrawingProps) => (
  <DrawingFrame
    label={label}
    {...traySize(DESKTOP_COLUMNS)}
    phone={{
      ...traySize(PHONE_COLUMNS),
      content: renderTray(PHONE_COLUMNS, 'cursor-halo-phone'),
    }}
  >
    {renderTray(DESKTOP_COLUMNS, 'cursor-halo')}
  </DrawingFrame>
);
