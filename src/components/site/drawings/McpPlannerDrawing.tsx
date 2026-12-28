import {ChatGptIcon} from './common/ChatGptIcon';
import {ClaudeIcon} from './common/ClaudeIcon';
import {GeminiIcon} from './common/GeminiIcon';
import {MePersona} from './common/MePersona';
import {DRAWING_PEN} from './common/drawingPen';
import {WorkbenchIcon} from './common/WorkbenchIcon';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';
import {firmPen} from './common/firmLine';
import {Shape} from './common/Shape';

/** What this drawing adds to the drawing pen */
const PEN = {
  /** The line down the middle that splits Planning from Tracking */
  divider:
    'fill-none stroke-ink-faint stroke-[0.9] [stroke-linecap:round] [stroke-dasharray:3_4]',
  /** A node's name under it: AI CLIENT, USER, APP */
  nodeName: 'fill-ink-muted font-mono text-[7px] font-medium tracking-[0.07em]',
  /** My message in the chat: a wash bubble, and its line of text */
  myBubble: 'fill-wash stroke-none',
  myText:
    'fill-none stroke-ink-muted stroke-[1.6] [stroke-linecap:round] opacity-60',
  /** The AI's answer in the chat: an outlined bubble */
  aiBubble: firmPen('fill-card stroke-line', 0.8, '[stroke-linejoin:round]'),
  /** A line of quiet text: the AI's answer, a one-off's note on the board */
  quietText: 'fill-none stroke-ink-faint stroke-[1.6] [stroke-linecap:round]',
  /** The words beside a line, in capitals */
  lineWords:
    'fill-ink-soft font-mono text-[7.5px] font-medium tracking-[0.06em]',
  /** The way the plan settles onto the app over MCP, in red, and its words */
  settle:
    'fill-none stroke-accent stroke-[1.2] [stroke-linecap:round] [stroke-linejoin:round]',
  settleWords:
    'fill-accent-text font-mono text-[7.5px] font-medium tracking-[0.06em]',
  /** Planning by hand, dashed, and its words */
  manual:
    'fill-none stroke-ink-muted stroke-[0.9] [stroke-linecap:round] [stroke-dasharray:3_3]',
  manualHead:
    'fill-none stroke-ink-muted stroke-[0.9] [stroke-linecap:round] [stroke-linejoin:round]',
  manualWords:
    'fill-ink-muted font-mono text-[7.5px] font-medium tracking-[0.06em]',
  /** The board's title */
  boardTitle: 'fill-ink font-sans text-[8.5px] font-medium',
  /** A day's ring: its track, and how much of the day is done */
  ringTrack: 'fill-none stroke-wash stroke-[2.2]',
  ringDone: firmPen('fill-none stroke-line', 2.2, '[stroke-linecap:round]'),
  /** A day's letter under its ring, and today's */
  day: 'fill-ink-faint font-mono text-[5.5px] font-medium',
  today: 'fill-ink font-mono text-[5.5px] font-semibold',
  /** A column's name */
  column: 'fill-ink-muted font-mono text-[5.8px] font-medium tracking-[0.08em]',
  /** A card to do, outlined, and a card done, a faded wash */
  todoCard: 'fill-card stroke-ink-faint stroke-[0.8]',
  doneCard: 'fill-wash stroke-none opacity-70',
  /** A card's title, and a done card's */
  todoTitle: firmPen('fill-none stroke-line', 1.8, '[stroke-linecap:round]'),
  doneTitle: 'fill-none stroke-ink-faint stroke-[1.8] [stroke-linecap:round]',
  /** A dot of a habit's week or a project's steps, empty and done */
  dot: 'fill-none stroke-ink-faint stroke-[0.7]',
  dotDone: firmPen('fill-line stroke-none', 0),
  /** The line a project's steps sit on */
  stepLine: 'fill-none stroke-ink-faint stroke-[0.7]',
  /** A card's check: empty, or filled with its tick */
  check: 'fill-none stroke-ink-faint stroke-[0.8]',
  checkDone: 'fill-ink-faint stroke-none',
  tick: 'fill-none stroke-card stroke-1 [stroke-linecap:round] [stroke-linejoin:round]',
};

/** The two halves: the line between them, and the centre of each */
const DIVIDER_X = 222;
const PLANNING_X = 111;
const TRACKING_X = 333;
const HALF_TITLE_Y = 42;

/** The chat window, at the triangle's top: its top left corner and size */
const WINDOW = {left: 79, top: 104, width: 64, height: 66};
/** The window's title bar, and the AI clients' icons on it */
const TITLE_BAR_Y = WINDOW.top + 15;
const CLIENT_ICON_SIZE = 9;
const CLIENT_ICON_TOP = 107;
/** The left edges of Claude's, ChatGPT's and Gemini's icons */
const CLAUDE_LEFT = 83;
const CHATGPT_LEFT = 94;
const GEMINI_LEFT = 105;

/** The triangle's base: me on the left, the app on the right */
const BASE_Y = 263;
const USER_X = 33;
const USER_RADIUS = 18;
const APP_ICON = {left: 172, top: 246, size: 34};

/** The board, in the middle of the Tracking half */
const BOARD = {left: 237, top: 85, width: 192, height: 212};

/** The week's rings: their row, radius, and where Monday's sits and the next */
const RING_Y = 122;
const RING_RADIUS = 7;
const FIRST_RING_X = 256;
const RING_GAP = 77 / 3;
const DAY_LETTER_Y = 138;

/** A day of the week on the board: its letter and how much of it is done */
interface WeekDay {
  letter: string;
  /** From 0, nothing, to 1, all of it */
  done: number;
}

/** The week, Monday to Sunday; today is Thursday */
const WEEK: readonly WeekDay[] = [
  {letter: 'M', done: 1},
  {letter: 'T', done: 0.8},
  {letter: 'W', done: 1},
  {letter: 'T', done: 0.35},
  {letter: 'F', done: 0},
  {letter: 'S', done: 0},
  {letter: 'S', done: 0},
];
const TODAY = 3;

/** What a card on the board holds under its title */
enum CardKind {
  /** A habit: its five days this week, as dots */
  Habit = 'habit',
  /** A project: its six steps, as dots on a line */
  Project = 'project',
  /** A one-off: a line of note */
  OneOff = 'one-off',
}

/** A card on the board */
interface BoardCard {
  kind: CardKind;
  /** How long its title runs */
  titleLength: number;
  /** For a habit or a project, how many of its dots are done */
  dotsDone?: number;
}

/** The two columns: where each starts, and the cards in it */
const TODO_LEFT = 249;
const DONE_LEFT = 336;
const COLUMN_NAME_Y = 149;
const TODO_CARDS: readonly BoardCard[] = [
  {kind: CardKind.Habit, titleLength: 36.4, dotsDone: 3},
  {kind: CardKind.Project, titleLength: 44.6, dotsDone: 3},
  {kind: CardKind.OneOff, titleLength: 50.2},
  {kind: CardKind.OneOff, titleLength: 40.5},
  {kind: CardKind.Project, titleLength: 32.4, dotsDone: 1},
];
const DONE_CARDS: readonly BoardCard[] = [
  {kind: CardKind.Habit, titleLength: 44.6, dotsDone: 5},
  {kind: CardKind.OneOff, titleLength: 32.4},
  {kind: CardKind.Project, titleLength: 48.6, dotsDone: 4},
];

/** A card's size, and the first card's top */
const CARD_WIDTH = 81;
const CARD_HEIGHT = 22;
const CARD_PITCH = 27;
const FIRST_CARD_TOP = 156;
/** How many dots a habit and a project have */
const HABIT_DAYS = 5;
const PROJECT_STEPS = 6;
/** A row of dots on a card: the first one's offset from the card's left, their gap and radius */
interface DotRow {
  offset: number;
  gap: number;
  radius: number;
}
/** A habit's dots: the first one's offset from the card's left, their gap and radius */
const HABIT_DOT: DotRow = {offset: 7.5, gap: 5.5, radius: 1.7};
/** A project's dots, on the line its steps sit on */
const STEP_DOT: DotRow = {offset: 7, gap: 6, radius: 1.5};
/** Where a card's check sits, from its left */
const CHECK_OFFSET = 73;
/** A one-off's note line */
const NOTE_LENGTH = 24.3;

/**
 * The end of a ring's arc that covers `done` of the day, from the top,
 * clockwise.
 */
const ringArcPath = (centreX: number, done: number) => {
  const angle = done * 2 * Math.PI;
  const endX = centreX + RING_RADIUS * Math.sin(angle);
  const endY = RING_Y - RING_RADIUS * Math.cos(angle);
  const largeArc = done > 0.5 ? 1 : 0;
  return `M${centreX} ${RING_Y - RING_RADIUS}A${RING_RADIUS} ${RING_RADIUS} 0 ${largeArc} 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`;
};

/**
 * Product case 1, MCP-Assisted Weekly Planner and Tracker: a dashed line
 * splits the drawing into Planning and Tracking. On the left, an even
 * triangle: I discuss my week with my AI client, a chat window that could be
 * Claude, ChatGPT or Gemini, and it settles the plan onto the Mars Workbench
 * app over MCP, the one red line; a dashed line from me to the app says I can
 * still plan by hand. On the right, the app's board with the week on it.
 * Drawn on the case drawing canvas in the theme's variables, so it follows the
 * theme; the app icons keep their own colours in both themes.
 */
export const McpPlannerDrawing = ({label}: DrawingProps) => {
  const renderDay = ({letter, done}: WeekDay, index: number) => {
    const centreX = FIRST_RING_X + index * RING_GAP;
    return (
      <g key={index}>
        <circle
          className={PEN.ringTrack}
          cx={centreX}
          cy={RING_Y}
          r={RING_RADIUS}
        />
        {done === 1 && (
          <Shape
            as="circle"
            pen={PEN.ringDone}
            cx={centreX}
            cy={RING_Y}
            r={RING_RADIUS}
          />
        )}
        {done > 0 && done < 1 && (
          <Shape as="path" pen={PEN.ringDone} d={ringArcPath(centreX, done)} />
        )}
        <text
          className={index === TODAY ? PEN.today : PEN.day}
          x={centreX}
          y={DAY_LETTER_Y}
          textAnchor="middle"
        >
          {letter}
        </text>
      </g>
    );
  };

  /** What a card holds under its title, on the row at `rowY` */
  const renderCardDetail = (
    {kind, dotsDone = 0}: BoardCard,
    left: number,
    rowY: number,
    isDone: boolean,
  ) => {
    const renderDots = (count: number, {offset, gap, radius}: DotRow) =>
      Array.from({length: count}, (_, index) => (
        <Shape
          as="circle"
          key={index}
          pen={index < dotsDone ? PEN.dotDone : PEN.dot}
          cx={left + offset + index * gap}
          cy={rowY}
          r={radius}
        />
      ));
    switch (kind) {
      case CardKind.Habit:
        return renderDots(HABIT_DAYS, HABIT_DOT);
      case CardKind.Project:
        return (
          <>
            <path
              className={PEN.stepLine}
              d={`M${left + STEP_DOT.offset} ${rowY}h${(PROJECT_STEPS - 1) * STEP_DOT.gap}`}
            />
            {renderDots(PROJECT_STEPS, STEP_DOT)}
          </>
        );
      case CardKind.OneOff:
        return (
          <path
            className={isDone ? PEN.doneTitle : PEN.quietText}
            d={`M${left + 6} ${rowY}H${left + 6 + NOTE_LENGTH}`}
          />
        );
      default: {
        const unhandled: never = kind;
        return unhandled;
      }
    }
  };

  const renderCard = (
    card: BoardCard,
    index: number,
    left: number,
    isDone: boolean,
  ) => {
    const top = FIRST_CARD_TOP + index * CARD_PITCH;
    const checkX = left + CHECK_OFFSET;
    const checkY = top + 14.5;
    return (
      <g key={index}>
        <rect
          className={isDone ? PEN.doneCard : PEN.todoCard}
          x={left}
          y={top}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          rx={3}
        />
        <Shape
          as="path"
          pen={isDone ? PEN.doneTitle : PEN.todoTitle}
          d={`M${left + 6} ${top + 7}H${left + 6 + card.titleLength}`}
        />
        {renderCardDetail(card, left, top + 15.5, isDone)}
        {isDone ? (
          <>
            <circle className={PEN.checkDone} cx={checkX} cy={checkY} r={3.6} />
            <path
              className={PEN.tick}
              d={`M${checkX - 1.8} ${checkY - 0.1}l1.3 1.3l2.3 -2.5`}
            />
          </>
        ) : (
          <circle className={PEN.check} cx={checkX} cy={checkY} r={3.6} />
        )}
      </g>
    );
  };

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      {/* The two halves */}
      <path className={PEN.divider} d={`M${DIVIDER_X} 26V310`} />
      <text
        className={DRAWING_PEN.label}
        x={PLANNING_X}
        y={HALF_TITLE_Y}
        textAnchor="middle"
      >
        PLANNING
      </text>
      <text
        className={DRAWING_PEN.label}
        x={TRACKING_X}
        y={HALF_TITLE_Y}
        textAnchor="middle"
      >
        TRACKING
      </text>

      {/* The AI client: a chat window, any of three AIs */}
      <text className={PEN.nodeName} x={PLANNING_X} y={97} textAnchor="middle">
        AI CLIENT
      </text>
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={WINDOW.left}
        y={WINDOW.top}
        width={WINDOW.width}
        height={WINDOW.height}
        rx={6}
      />
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M${WINDOW.left} ${TITLE_BAR_Y}H${WINDOW.left + WINDOW.width}`}
      />
      <ClaudeIcon
        left={CLAUDE_LEFT}
        top={CLIENT_ICON_TOP}
        size={CLIENT_ICON_SIZE}
      />
      <ChatGptIcon
        left={CHATGPT_LEFT}
        top={CLIENT_ICON_TOP}
        size={CLIENT_ICON_SIZE}
      />
      <GeminiIcon
        left={GEMINI_LEFT}
        top={CLIENT_ICON_TOP}
        size={CLIENT_ICON_SIZE}
      />
      {/* My message on the right, then the AI's answer on the left */}
      <path
        className={PEN.myBubble}
        d="M109 125H134Q138 125 138 129V134Q138 138 134 138H132L137 142L127 138H109Q105 138 105 134V129Q105 125 109 125Z"
      />
      <path className={PEN.myText} d="M110 131.5H123.1" />
      <Shape
        as="path"
        pen={PEN.aiBubble}
        d="M88 144H120Q124 144 124 148V158Q124 162 120 162H95L85 166L90 162H88Q84 162 84 158V148Q84 144 88 144Z"
      />
      <path className={PEN.quietText} d="M89 150.5H119" />
      <path className={PEN.quietText} d="M89 155.5H107" />

      {/* Discuss: me and the AI client, both ways */}
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d="M44.1 245.1L89 172.6M89.2 179.1L89 172.6L83 175.3M43.9 238.6L44.1 245.1L50 242.4"
      />
      <text className={PEN.lineWords} x={59.5} y={211.8} textAnchor="end">
        DISCUSS
      </text>

      {/* Settle plan: the AI client onto the app, over MCP */}
      <path
        className={PEN.settle}
        d="M133 172.6L176.9 243.4M170.9 240.7L176.9 243.4L177.1 236.9"
      />
      <text className={PEN.settleWords} x={162} y={206}>
        MCP
      </text>
      <text className={PEN.settleWords} x={162} y={216}>
        SETTLE PLAN
      </text>

      {/* Manual: me onto the app, by hand */}
      <path className={PEN.manual} d={`M54 ${BASE_Y}L169 ${BASE_Y}`} />
      <path
        className={PEN.manualHead}
        d={`M163.5 ${BASE_Y + 3.6}L169 ${BASE_Y}L163.5 ${BASE_Y - 3.6}`}
      />
      <text
        className={PEN.manualWords}
        x={PLANNING_X}
        y={BASE_Y - 5}
        textAnchor="middle"
      >
        MANUAL
      </text>

      {/* Me, and the app */}
      <MePersona centreX={USER_X} centreY={BASE_Y} radius={USER_RADIUS} />
      <text className={PEN.nodeName} x={USER_X} y={292} textAnchor="middle">
        USER
      </text>
      <WorkbenchIcon {...APP_ICON} />
      <text
        className={PEN.nodeName}
        x={APP_ICON.left + APP_ICON.size / 2}
        y={291}
        textAnchor="middle"
      >
        APP
      </text>

      {/* The app's board, with the week on it */}
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={BOARD.left}
        y={BOARD.top}
        width={BOARD.width}
        height={BOARD.height}
        rx={9}
      />
      <text className={PEN.boardTitle} x={TODO_LEFT} y={104}>
        This week
      </text>
      {WEEK.map(renderDay)}
      <text className={PEN.column} x={TODO_LEFT} y={COLUMN_NAME_Y}>
        TODO · TODAY
      </text>
      <text className={PEN.column} x={DONE_LEFT} y={COLUMN_NAME_Y}>
        DONE · THIS WEEK
      </text>
      {TODO_CARDS.map((card, index) =>
        renderCard(card, index, TODO_LEFT, false),
      )}
      {DONE_CARDS.map((card, index) =>
        renderCard(card, index, DONE_LEFT, true),
      )}
    </DrawingFrame>
  );
};
