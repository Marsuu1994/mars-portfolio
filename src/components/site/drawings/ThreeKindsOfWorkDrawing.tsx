import {drawCircle, drawPath, drawRect} from './common/projectPen';
import {
  ArrowHeadDirection,
  DRAWING_PEN,
  arrowHeadPath,
} from './common/drawingPen';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the sketch pen */
const PEN = {
  /** A day's letter under the habit's dots */
  day: 'fill-ink-faint font-mono text-[8px]',
  /** A card on the week's board */
  chip: 'fill-card stroke-ink-faint stroke-[0.8]',
};

/** The three kinds, each a card in a column: its name, and the column's left edge */
const COLUMNS = [
  {name: 'HABIT', left: 24},
  {name: 'PROJECT', left: 162},
  {name: 'ONE-OFF', left: 300},
] as const;
const COLUMN_WIDTH = 120;
const CARD_TOP = 52;
const CARD_HEIGHT = 140;
/** Where the arrows from the cards end, at the board's top */
const BOARD = {left: 24, top: 230, width: 396, height: 84};

/** The habit's week: a dot a day, the first five done */
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAYS_DONE = 5;
const DOTS = {left: 39, step: 15, top: 160, radius: 4.2};

/** The project's path: six steps climbing to its flag, the first three done */
const STEPS = {left: 176, bottom: 170, width: 15, rise: 14, count: 6, done: 3};

/** The week's board: seven days, and the cards on each, by kind */
enum ChipKind {
  Habit = 'habit',
  Step = 'step',
  OneOff = 'one-off',
}
const BOARD_DAYS = 7;
const CHIP = {width: 40, height: 10, firstTop: 259, rowStep: 14};
const CHIPS_BY_DAY: readonly (readonly ChipKind[])[] = [
  [ChipKind.Habit, ChipKind.Step, ChipKind.OneOff],
  [ChipKind.Habit, ChipKind.Step],
  [ChipKind.Habit, ChipKind.OneOff, ChipKind.Step],
  [ChipKind.Habit, ChipKind.Step],
  [ChipKind.Habit, ChipKind.OneOff],
  [ChipKind.Step],
  [ChipKind.Habit],
];

/** A small mono label, centred on `centreX` */
const drawCentredLabel = (
  centreX: number,
  top: number,
  content: string,
  className = DRAWING_PEN.label,
) => (
  <text className={className} x={centreX} y={top} textAnchor="middle">
    {content}
  </text>
);

/** The habit: a loop, and its week of dots */
const renderHabit = (left: number) => {
  const centreX = left + COLUMN_WIDTH / 2;
  return (
    <>
      {drawPath(`M${centreX + 8.2} 77.4A24 24 0 1 1 ${centreX - 8.2} 77.4`)}
      {drawPath(
        arrowHeadPath(centreX - 7, 77.4, ArrowHeadDirection.Right),
        DRAWING_PEN.line,
      )}
      {drawCentredLabel(centreX, 104, 'DAILY')}
      {DAY_LETTERS.map((letter, day) => {
        const dotX = DOTS.left + DOTS.step * day;
        return (
          <g key={day}>
            {drawCircle(
              dotX,
              DOTS.top,
              DOTS.radius,
              day < DAYS_DONE ? DRAWING_PEN.softSolid : DRAWING_PEN.quietBox,
            )}
            {drawCentredLabel(dotX, DOTS.top + 17, letter, PEN.day)}
          </g>
        );
      })}
    </>
  );
};

/** The project: steps climbing to a red flag */
const renderProject = () => {
  const {left, bottom, width, rise, count, done} = STEPS;
  const treads = Array.from({length: count}, (_, step) => ({
    fromX: left + width * step,
    top: bottom - rise * step,
    isDone: step < done,
  }));
  const flagX = left + width * count;
  const flagFoot = bottom - rise * count;
  return (
    <>
      {treads.map(({fromX, top, isDone}) => (
        <g key={fromX}>
          {drawPath(
            `M${fromX} ${top}H${fromX + width}V${top - rise}`,
            isDone
              ? DRAWING_PEN.line
              : `${DRAWING_PEN.quietLine} ${DRAWING_PEN.dashed}`,
          )}
          {drawCircle(
            fromX + width / 2,
            top - 4,
            3,
            isDone ? DRAWING_PEN.softSolid : DRAWING_PEN.quietBox,
          )}
        </g>
      ))}
      {drawPath(`M${flagX} ${flagFoot}V${flagFoot - 22}`)}
      {drawPath(
        `M${flagX} ${flagFoot - 22}L${flagX + 14} ${flagFoot - 17}L${flagX} ${flagFoot - 12}Z`,
        DRAWING_PEN.accent,
      )}
    </>
  );
};

/** The one-off: a single task with a tick, over its place in the priority matrix */
const renderOneOff = () => (
  <>
    {drawRect(322, 66, 76, 30, DRAWING_PEN.box, 4)}
    {drawPath('M331 81L335.5 85.5L343 76')}
    {drawPath('M351 78H388', DRAWING_PEN.quietLine)}
    {drawPath('M351 85H376', DRAWING_PEN.quietLine)}
    {drawPath('M345 96V118', DRAWING_PEN.thread)}
    {drawRect(330, 110, 60, 60, DRAWING_PEN.quietBox, 2)}
    {drawRect(330.5, 110.5, 29.5, 29.5, DRAWING_PEN.wash, 0)}
    {drawPath('M360 110V170M330 140H390', DRAWING_PEN.quietLine)}
    {drawCircle(345, 125, 3.5, DRAWING_PEN.softSolid)}
  </>
);

/** A card on the board, with its kind's mark */
const renderChip = (kind: ChipKind, left: number, top: number) => {
  const middle = top + CHIP.height / 2;
  const mark = () => {
    switch (kind) {
      case ChipKind.Habit:
        return drawCircle(left + 6, middle, 2, DRAWING_PEN.softSolid);
      case ChipKind.Step:
        return drawPath(
          `M${left + 4} ${middle}H${left + 9}M${left + 11} ${middle}H${left + 16}`,
          DRAWING_PEN.fineLine,
        );
      case ChipKind.OneOff:
        return null;
      default: {
        const unhandled: never = kind;
        throw new Error(`No mark for ${String(unhandled)}`);
      }
    }
  };
  return (
    <g key={`${left} ${top}`}>
      {drawRect(left, top, CHIP.width, CHIP.height, PEN.chip, 2)}
      {mark()}
    </g>
  );
};

/** The week's board, with its days and their cards */
const renderBoard = () => {
  const {left, top, width, height} = BOARD;
  const dayWidth = (width - 24) / BOARD_DAYS;
  const daysLeft = left + 12;
  return (
    <>
      {drawRect(left, top, width, height, DRAWING_PEN.fineBox, 6)}
      <text className={DRAWING_PEN.label} x={left + 12} y={top + 17}>
        THIS WEEK
      </text>
      {Array.from({length: BOARD_DAYS - 1}, (_, day) => (
        <g key={day}>
          {drawPath(
            `M${(daysLeft + dayWidth * (day + 1)).toFixed(1)} ${top + 26}V${top + height - 8}`,
            DRAWING_PEN.quietLine,
          )}
        </g>
      ))}
      {CHIPS_BY_DAY.map((chips, day) =>
        chips.map((kind, row) =>
          renderChip(
            kind,
            daysLeft + dayWidth * day + (dayWidth - CHIP.width) / 2,
            CHIP.firstTop + CHIP.rowStep * row,
          ),
        ),
      )}
    </>
  );
};

/**
 * The three kinds of work Mars Workbench keeps apart: a habit, a project and
 * a one-off, each on a card of its own, and all three meeting on the week's
 * board.
 */
export const ThreeKindsOfWorkDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
    {COLUMNS.map(({name, left}) => {
      const centreX = left + COLUMN_WIDTH / 2;
      const cardBottom = CARD_TOP + CARD_HEIGHT;
      return (
        <g key={name}>
          {drawCentredLabel(centreX, CARD_TOP - 12, name)}
          {drawRect(
            left,
            CARD_TOP,
            COLUMN_WIDTH,
            CARD_HEIGHT,
            DRAWING_PEN.fineBox,
            6,
          )}
          {drawPath(`M${centreX} ${cardBottom + 6}V${BOARD.top - 6}`)}
          {drawPath(
            arrowHeadPath(centreX, BOARD.top - 5, ArrowHeadDirection.Down),
          )}
        </g>
      );
    })}
    {renderHabit(COLUMNS[0].left)}
    {renderProject()}
    {renderOneOff()}
    {renderBoard()}
  </DrawingFrame>
);
