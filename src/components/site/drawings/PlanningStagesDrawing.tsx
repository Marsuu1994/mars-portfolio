import {AI_CLIENT_WINDOW, AiClientWindow} from './common/AiClientWindow';
import {
  ArrowHeadDirection,
  DRAWING_PEN,
  arrowHeadPath,
} from './common/drawingPen';
import type {Pen} from './common/firmLine';
import {MePersona} from './common/MePersona';
import {PlanningHistoryBars} from './common/PlanningHistoryBars';
import {Shape} from './common/Shape';
import {WorkbenchIcon} from './common/WorkbenchIcon';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the drawing pen */
const PEN = {
  stageName: 'fill-ink font-sans text-[13px] font-semibold',
  /** The words under a part or beside a line, in capitals */
  note: 'fill-ink-muted font-mono text-[8.5px] font-medium tracking-[0.06em]',
  /** The dotted line between two stages */
  divider:
    'fill-none stroke-ink-faint stroke-[0.7] [stroke-dasharray:2_3.5] [stroke-linecap:round]',
  /** My comment, going back to the agent, and its head */
  comment:
    'fill-none stroke-ink-muted stroke-1 [stroke-dasharray:3_3] [stroke-linecap:round]',
  commentHead:
    'fill-none stroke-ink-muted stroke-1 [stroke-linecap:round] [stroke-linejoin:round]',
  /** The plan going onto the board over MCP, in red, and its word */
  mcp: 'fill-none stroke-accent stroke-[1.1] [stroke-linecap:round] [stroke-linejoin:round]',
  mcpWord:
    'fill-accent-text font-mono text-[8.5px] font-medium tracking-[0.06em]',
  /** The tag under whoever decides, outlined in red */
  decides: 'fill-none stroke-accent stroke-[0.9]',
  decidesWord:
    'fill-accent-text font-mono text-[7.5px] font-medium tracking-[0.06em]',
  /** A tick box on the form, ticked or empty */
  tickBox: 'fill-none stroke-ink-faint stroke-[0.8]',
  tickBoxOn: 'fill-ink-soft stroke-none',
};

/** The middle of each stage's row, and the lines between the rows */
const BY_HAND_Y = 60;
const AGENT_Y = 164;
const MCP_Y = 268;
const DIVIDER_YS = [112, 216];
const DIVIDER_ENDS = {left: 20, right: 424};

/** The stages' names and when each began, on the left */
const STAGES: readonly {name: string; month: string; y: number}[] = [
  {name: 'By hand', month: 'FEB', y: BY_HAND_Y},
  {name: 'In-app agent', month: 'JUN', y: AGENT_Y},
  {name: 'MCP', month: 'OCT', y: MCP_Y},
];

/** Me, when I start a stage, and where a stage ends: the board, or me again */
const ME_RADIUS = 17;
const ME_X = 160;
const END_X = 394;
/** How far under a row's middle its words and its tag sit */
const NOTE_OFFSET = 34;
const TAG = {width: 48, height: 13};

/** A sheet: the form, and the finished plan */
const SHEET = {width: 40, height: 44};
const FORM_X = 262;
const PLAN_X = 304;
/** The sheets' three rows, from a sheet's middle */
const SHEET_ROWS = [-12, 0, 12];
/** How long each line on the form is; the first two are ticked */
const FORM_LINES = [16, 12, 15];

const HISTORY_X = 145;
/** The agent's chat window */
const AGENT = {x: 228, width: 44, height: 40};
/** The app's icon on a box's top left corner, and how far it reaches past the corner */
const APP_ICON = {size: 15, reach: 7};

const CLIENT_LEFT = 232;
const CLIENT_X = CLIENT_LEFT + AI_CLIENT_WINDOW.width / 2;

const BOARD = {width: 52, height: 40};
/** The board's four cards, each from the board's middle */
const BOARD_CARDS = [
  {left: -21, top: -13},
  {left: 3, top: -13},
  {left: -21, top: 1},
  {left: 3, top: 1},
];

/**
 * The three ways I have planned a week, a row each, with a red tag under
 * whoever decides, and the app's icon on each box that is part of the app. By
 * hand, I fill in a form, and the plan goes into the app. With the in-app
 * agent, it reads last week and hands me a finished plan to approve or comment
 * on. Over MCP, I discuss the week with my AI client, which puts the plan into
 * the app. Drawn on the case drawing canvas in the theme's variables.
 */
export const PlanningStagesDrawing = ({label}: DrawingProps) => {
  const renderNote = (middleX: number, baseY: number, words: string) => (
    <text className={PEN.note} x={middleX} y={baseY} textAnchor="middle">
      {words}
    </text>
  );

  const renderDecides = (middleX: number, rowY: number) => (
    <>
      <rect
        className={PEN.decides}
        x={middleX - TAG.width / 2}
        y={rowY + NOTE_OFFSET - 9}
        width={TAG.width}
        height={TAG.height}
        rx={TAG.height / 2}
      />
      <text
        className={PEN.decidesWord}
        x={middleX}
        y={rowY + NOTE_OFFSET}
        textAnchor="middle"
      >
        DECIDES
      </text>
    </>
  );

  const renderArrow = (
    fromX: number,
    toX: number,
    lineY: number,
    pen: Pen = DRAWING_PEN.fineLine,
  ) => (
    <Shape
      as="path"
      pen={pen}
      d={`M${fromX} ${lineY}H${toX}${arrowHeadPath(toX, lineY, ArrowHeadDirection.Right)}`}
    />
  );

  const renderSheet = (middleX: number, rowY: number) => (
    <Shape
      as="rect"
      pen={DRAWING_PEN.fineBox}
      x={middleX - SHEET.width / 2}
      y={rowY - SHEET.height / 2}
      {...SHEET}
      rx={3}
    />
  );

  /** The app's icon on the corner of a box that is part of the app */
  const renderAppIcon = (boxLeft: number, boxTop: number) => (
    <WorkbenchIcon
      left={boxLeft - APP_ICON.reach}
      top={boxTop - APP_ICON.reach}
      size={APP_ICON.size}
    />
  );

  const renderBoard = (rowY: number) => (
    <>
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={END_X - BOARD.width / 2}
        y={rowY - BOARD.height / 2}
        {...BOARD}
        rx={3}
      />
      {BOARD_CARDS.map(({left, top}) => (
        <rect
          key={`${left} ${top}`}
          className={DRAWING_PEN.wash}
          x={END_X + left}
          y={rowY + top}
          width={18}
          height={10}
          rx={1.5}
        />
      ))}
      {renderAppIcon(END_X - BOARD.width / 2, rowY - BOARD.height / 2)}
      {renderNote(END_X, rowY + NOTE_OFFSET, 'APP')}
    </>
  );

  const renderByHand = () => (
    <>
      <MePersona centreX={ME_X} centreY={BY_HAND_Y} radius={ME_RADIUS} />
      {renderDecides(ME_X, BY_HAND_Y)}
      {renderArrow(182, 238, BY_HAND_Y)}
      {renderSheet(FORM_X, BY_HAND_Y)}
      {SHEET_ROWS.map((offset, index) => (
        <g key={offset}>
          <rect
            className={index < 2 ? PEN.tickBoxOn : PEN.tickBox}
            x={FORM_X - 14}
            y={BY_HAND_Y + offset - 3}
            width={6}
            height={6}
            rx={1}
          />
          <path
            className={DRAWING_PEN.quietText}
            d={`M${FORM_X - 3} ${BY_HAND_Y + offset}h${FORM_LINES[index]}`}
          />
        </g>
      ))}
      {renderNote(FORM_X, BY_HAND_Y + NOTE_OFFSET, 'FORM')}
      {renderArrow(286, 364, BY_HAND_Y)}
      {renderBoard(BY_HAND_Y)}
    </>
  );

  const renderInAppAgent = () => (
    <>
      <PlanningHistoryBars centreX={HISTORY_X} baseY={AGENT_Y + 9} />
      {renderNote(HISTORY_X, AGENT_Y + NOTE_OFFSET, 'LAST WEEK')}
      {renderArrow(168, 200, AGENT_Y)}
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={AGENT.x - AGENT.width / 2}
        y={AGENT_Y - AGENT.height / 2}
        width={AGENT.width}
        height={AGENT.height}
        rx={5}
      />
      <rect
        className={DRAWING_PEN.wash}
        x={AGENT.x - 3}
        y={AGENT_Y - 13}
        width={18}
        height={8}
        rx={3}
      />
      <path
        className={DRAWING_PEN.quietText}
        d={`M${AGENT.x - 15} ${AGENT_Y + 2}h22M${AGENT.x - 15} ${AGENT_Y + 9}h14`}
      />
      {renderAppIcon(AGENT.x - AGENT.width / 2, AGENT_Y - AGENT.height / 2)}
      {renderDecides(AGENT.x, AGENT_Y)}
      {renderArrow(254, 280, AGENT_Y)}
      {renderSheet(PLAN_X, AGENT_Y)}
      {SHEET_ROWS.map(offset => (
        <rect
          key={offset}
          className={DRAWING_PEN.wash}
          x={PLAN_X - 15}
          y={AGENT_Y + offset - 4}
          width={30}
          height={8}
          rx={1.5}
        />
      ))}
      {renderNote(PLAN_X, AGENT_Y + NOTE_OFFSET, 'PLAN')}
      {renderArrow(328, 372, AGENT_Y)}
      <MePersona centreX={END_X} centreY={AGENT_Y} radius={ME_RADIUS} />
      {renderNote(END_X, AGENT_Y + NOTE_OFFSET, 'APPROVE')}

      {/* Or my comment goes back to the agent, for a new plan */}
      <path
        className={PEN.comment}
        d={`M${END_X} ${AGENT_Y - 21}C390 ${AGENT_Y - 46} 250 ${AGENT_Y - 50} 236 ${AGENT_Y - 26}`}
      />
      <path
        className={PEN.commentHead}
        d={`M235 ${AGENT_Y - 32}L236 ${AGENT_Y - 26}L242 ${AGENT_Y - 29}`}
      />
      <rect
        className={DRAWING_PEN.paper}
        x={282}
        y={AGENT_Y - 46}
        width={66}
        height={12}
      />
      {renderNote(315, AGENT_Y - 37, 'OR COMMENT')}
    </>
  );

  const renderMcp = () => (
    <>
      <MePersona centreX={ME_X} centreY={MCP_Y} radius={ME_RADIUS} />
      {renderDecides(ME_X, MCP_Y)}
      {/* Discuss: me and my AI client, both ways */}
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M176 ${MCP_Y - 12}Q202 ${MCP_Y - 30} 228 ${MCP_Y - 12}m-6.5 0.3l6.5 -0.3l-2.8 -5.8`}
      />
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M228 ${MCP_Y + 12}Q202 ${MCP_Y + 30} 178 ${MCP_Y + 12}m6.5 -0.3l-6.5 0.3l2.8 5.8`}
      />
      {renderNote(204, MCP_Y + 3, 'DISCUSS')}
      <AiClientWindow
        left={CLIENT_LEFT}
        top={MCP_Y - AI_CLIENT_WINDOW.height / 2}
      />
      {renderNote(CLIENT_X, MCP_Y + 47, 'AI CLIENTS')}
      {renderArrow(302, 364, MCP_Y, PEN.mcp)}
      <text className={PEN.mcpWord} x={333} y={MCP_Y - 7} textAnchor="middle">
        MCP
      </text>
      {renderBoard(MCP_Y)}
    </>
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      {DIVIDER_YS.map(dividerY => (
        <path
          key={dividerY}
          className={PEN.divider}
          d={`M${DIVIDER_ENDS.left} ${dividerY}H${DIVIDER_ENDS.right}`}
        />
      ))}
      {STAGES.map(({name, month, y}) => (
        <g key={name}>
          <text className={PEN.stageName} x={DIVIDER_ENDS.left} y={y - 4}>
            {name}
          </text>
          <text className={DRAWING_PEN.label} x={DIVIDER_ENDS.left} y={y + 12}>
            {month}
          </text>
        </g>
      ))}
      {renderByHand()}
      {renderInAppAgent()}
      {renderMcp()}
    </DrawingFrame>
  );
};
