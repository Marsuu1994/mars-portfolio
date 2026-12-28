import {firmPen} from './common/firmLine';
import {
  ArrowHeadDirection,
  DRAWING_PEN,
  arrowHeadPath,
} from './common/drawingPen';
import {JiraIcon} from './common/JiraIcon';
import {Shape} from './common/Shape';
import {WorkbenchIcon} from './common/WorkbenchIcon';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the drawing pen */
const PEN = {
  /** A ticket, a card, a column or a calendar: the card's paper in a firm line */
  box: firmPen('fill-card stroke-line', 1.2, '[stroke-linejoin:round]'),
  /** A column of a board, finer */
  column: firmPen('fill-card stroke-line', 1),
  calendarLine: firmPen('fill-none stroke-line', 1, '[stroke-linecap:round]'),
  /** A line of text on a ticket or a card */
  text: 'fill-none stroke-ink-faint stroke-[1.6] [stroke-linecap:round]',
  /** A card's check, empty */
  check: 'fill-card stroke-ink-faint stroke-[0.9]',
  dot: 'fill-ink-faint stroke-none',
  divider: 'fill-none stroke-ink-faint stroke-[0.7] [stroke-dasharray:2_3]',
  points: 'fill-ink font-sans text-[15px] font-semibold',
  /** The words of a pair */
  word: 'fill-ink-soft font-sans text-[14px]',
  arrow:
    'fill-none stroke-accent stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]',
};

/** The two sides' names and icons, over the pairs */
const ICON_TOP = 24;
const ICON_SIZE = 20;
const NAME_Y = 38;
/** Where each side starts: its icon, and its small pictures */
const JIRA_LEFT = 38;
const APP_LEFT = 262;
const NAME_OFFSET = 28;
const DIVIDER = 'M38 52H406';

/** Where the small pictures' middles sit from their side's left, and a pair's words */
const PICTURE_OFFSET = 23;
const WORD_OFFSET = 58;
/** The first pair's row, and the way down to the next */
const FIRST_ROW_Y = 87;
const ROW_PITCH = 64;
/** The arrow between a pair */
const ARROW = {from: 212, to: 250};

/** How many dots a calendar's row holds: a week */
const WEEK_DAYS = 7;
/** The points on Jira's story and on the app's task */
const POINTS = 3;

/** The small picture beside a word */
enum Picture {
  Ticket = 'ticket',
  Task = 'task',
  Columns = 'columns',
  Points = 'points',
  Sprint = 'sprint',
  Week = 'week',
}

/** One side of a pair: its picture and its word */
interface Side {
  picture: Picture;
  word: string;
}

/** The pairs, from Jira to the app, top to bottom */
const PAIRS: readonly {jira: Side; app: Side}[] = [
  {
    jira: {picture: Picture.Ticket, word: 'Ticket'},
    app: {picture: Picture.Task, word: 'Task'},
  },
  {
    jira: {picture: Picture.Columns, word: 'Status'},
    app: {picture: Picture.Columns, word: 'Column'},
  },
  {
    jira: {picture: Picture.Points, word: 'Story points'},
    app: {picture: Picture.Points, word: 'Task points'},
  },
  {
    jira: {picture: Picture.Sprint, word: 'Sprint planning'},
    app: {picture: Picture.Week, word: 'Weekly plan'},
  },
];

/** The rows of dots on a calendar, from its middle: two weeks for a sprint, one for the app's week */
const SPRINT_ROWS = [1, 9];
const WEEK_ROWS = [5];

/**
 * How the first version of Mars Workbench followed Jira: four pairs, one a
 * row, each with a red arrow from Jira's word to the app's. Drawn on the case
 * drawing canvas in the theme's variables; the app icons keep their own
 * colours in both themes.
 */
export const JiraMappingDrawing = ({label}: DrawingProps) => {
  const renderCalendar = (
    middleX: number,
    middleY: number,
    rows: readonly number[],
  ) => (
    <>
      <Shape
        as="rect"
        pen={PEN.box}
        x={middleX - 23}
        y={middleY - 15}
        width={46}
        height={31}
        rx={3}
      />
      <Shape
        as="path"
        pen={PEN.calendarLine}
        d={`M${middleX - 23} ${middleY - 6}H${middleX + 23}M${middleX - 12} ${middleY - 19}V${middleY - 12}M${middleX + 12} ${middleY - 19}V${middleY - 12}`}
      />
      {rows.flatMap(row =>
        Array.from({length: WEEK_DAYS}, (_, day) => (
          <circle
            key={`${row}-${day}`}
            className={PEN.dot}
            cx={middleX - 18 + day * 6}
            cy={middleY + row}
            r={1.7}
          />
        )),
      )}
    </>
  );

  const renderPicture = (
    picture: Picture,
    middleX: number,
    middleY: number,
  ) => {
    switch (picture) {
      case Picture.Ticket:
        return (
          <>
            <Shape
              as="path"
              pen={PEN.box}
              d={`M${middleX - 23} ${middleY - 15}H${middleX + 23}V${middleY - 5}A5 5 0 0 0 ${middleX + 23} ${middleY + 5}V${middleY + 15}H${middleX - 23}V${middleY + 5}A5 5 0 0 0 ${middleX - 23} ${middleY - 5}Z`}
            />
            <path
              className={PEN.text}
              d={`M${middleX - 12} ${middleY - 5}H${middleX + 11}M${middleX - 12} ${middleY + 4}H${middleX + 2}`}
            />
          </>
        );
      case Picture.Task:
        return (
          <>
            <Shape
              as="rect"
              pen={PEN.box}
              x={middleX - 23}
              y={middleY - 15}
              width={46}
              height={30}
              rx={4}
            />
            <path
              className={PEN.text}
              d={`M${middleX - 16} ${middleY - 5}H${middleX + 9}M${middleX - 16} ${middleY + 4}H${middleX}`}
            />
            <circle
              className={PEN.check}
              cx={middleX + 14}
              cy={middleY + 6}
              r={4}
            />
          </>
        );
      case Picture.Columns:
        // Three columns, the card in the middle one in red
        return [0, 1, 2].map(column => (
          <g key={column}>
            <Shape
              as="rect"
              pen={PEN.column}
              x={middleX - 23 + column * 16}
              y={middleY - 16}
              width={14}
              height={32}
              rx={2}
            />
            <rect
              className={column === 1 ? DRAWING_PEN.accent : DRAWING_PEN.wash}
              x={middleX - 20.5 + column * 16}
              y={middleY - 12}
              width={9}
              height={6}
              rx={1}
            />
          </g>
        ));
      case Picture.Points:
        return (
          <>
            <Shape as="circle" pen={PEN.box} cx={middleX} cy={middleY} r={14} />
            <text
              className={PEN.points}
              x={middleX}
              y={middleY + 4.5}
              textAnchor="middle"
            >
              {POINTS}
            </text>
          </>
        );
      case Picture.Sprint:
        return renderCalendar(middleX, middleY, SPRINT_ROWS);
      case Picture.Week:
        return renderCalendar(middleX, middleY, WEEK_ROWS);
      default: {
        const unhandled: never = picture;
        return unhandled;
      }
    }
  };

  const renderSide = ({picture, word}: Side, left: number, rowY: number) => (
    <>
      {renderPicture(picture, left + PICTURE_OFFSET, rowY)}
      <text className={PEN.word} x={left + WORD_OFFSET} y={rowY + 4}>
        {word}
      </text>
    </>
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      <JiraIcon left={JIRA_LEFT} top={ICON_TOP} size={ICON_SIZE} />
      <text
        className={DRAWING_PEN.label}
        x={JIRA_LEFT + NAME_OFFSET}
        y={NAME_Y}
      >
        JIRA
      </text>
      <WorkbenchIcon left={APP_LEFT} top={ICON_TOP} size={ICON_SIZE} />
      <text className={DRAWING_PEN.label} x={APP_LEFT + NAME_OFFSET} y={NAME_Y}>
        MY APP
      </text>
      <path className={PEN.divider} d={DIVIDER} />
      {PAIRS.map(({jira, app}, index) => {
        const rowY = FIRST_ROW_Y + index * ROW_PITCH;
        return (
          <g key={jira.word}>
            {renderSide(jira, JIRA_LEFT, rowY)}
            <path
              className={PEN.arrow}
              d={`M${ARROW.from} ${rowY}H${ARROW.to}${arrowHeadPath(ARROW.to, rowY, ArrowHeadDirection.Right)}`}
            />
            {renderSide(app, APP_LEFT, rowY)}
          </g>
        );
      })}
    </DrawingFrame>
  );
};
