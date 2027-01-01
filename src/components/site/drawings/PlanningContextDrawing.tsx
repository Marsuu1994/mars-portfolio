import {AiClientIcons} from './common/AiClientIcons';
import {DRAWING_PEN} from './common/drawingPen';
import {firmPen} from './common/firmLine';
import {PlanningHistoryBars} from './common/PlanningHistoryBars';
import {Shape} from './common/Shape';
import {WorkbenchIcon} from './common/WorkbenchIcon';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the drawing pen */
const PEN = {
  /** What the MCP-assisted flow knows, all of it */
  everything: firmPen('fill-card stroke-line', 1.2),
  /** My planning history, a circle of wash */
  history: firmPen('fill-wash stroke-line', 1),
  /** A thing known, in a circle */
  known: 'fill-ink-soft font-sans text-[11px]',
  /** The name under each side */
  name: 'fill-ink font-sans text-[13px] font-semibold',
};

/** The in-app agent's side: its one circle, its icon above and its name under it */
const AGENT = {x: 88, historyY: 178, iconTop: 98, iconSize: 20, nameY: 250};

/** The MCP-assisted flow's side: the large circle, and the same small one in it */
const FLOW = {x: 296, y: 164, radius: 126, historyY: 212, nameY: 314};
/** The AI clients' icons, in a row over the large circle's top edge */
const ICON_SIZE = 20;
const ICON_GAP = 5;
const ICONS_WIDTH = 3 * ICON_SIZE + 2 * ICON_GAP;
const ICONS = {left: FLOW.x - ICONS_WIDTH / 2, top: 28};
/** The room the circle's line leaves around the icons */
const ICONS_ROOM = 6;

const HISTORY_RADIUS = 44;
const HISTORY_LINES = ['Planning', 'history'];

/** What else the flow knows, each in a pill: its middle and its width */
const PILL_HEIGHT = 24;
const PILLS: readonly {name: string; x: number; y: number; width: number}[] = [
  {name: 'Calendar', x: 296, y: 82, width: 78},
  {name: 'Memory', x: 232, y: 132, width: 72},
  {name: 'Past chats', x: 360, y: 132, width: 82},
];

/**
 * What each one knows when it plans with me: the in-app agent, one small
 * circle of planning history; the MCP-assisted flow, a large circle that holds
 * the same history with my calendar, its memory and our past chats. Drawn on
 * the case drawing canvas in the theme's variables.
 */
export const PlanningContextDrawing = ({label}: DrawingProps) => {
  const renderHistory = (centreX: number, centreY: number) => (
    <>
      <Shape
        as="circle"
        pen={PEN.history}
        cx={centreX}
        cy={centreY}
        r={HISTORY_RADIUS}
      />
      <PlanningHistoryBars centreX={centreX} baseY={centreY - 1} />
      {HISTORY_LINES.map((line, index) => (
        <text
          key={line}
          className={PEN.known}
          x={centreX}
          y={centreY + 17 + index * 13}
          textAnchor="middle"
        >
          {line}
        </text>
      ))}
    </>
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      <WorkbenchIcon
        left={AGENT.x - AGENT.iconSize / 2}
        top={AGENT.iconTop}
        size={AGENT.iconSize}
      />
      {renderHistory(AGENT.x, AGENT.historyY)}
      <text
        className={PEN.name}
        x={AGENT.x}
        y={AGENT.nameY}
        textAnchor="middle"
      >
        In-app agent
      </text>

      <Shape
        as="circle"
        pen={PEN.everything}
        cx={FLOW.x}
        cy={FLOW.y}
        r={FLOW.radius}
      />
      <rect
        className={DRAWING_PEN.paper}
        x={ICONS.left - ICONS_ROOM}
        y={ICONS.top - ICONS_ROOM}
        width={ICONS_WIDTH + 2 * ICONS_ROOM}
        height={ICON_SIZE + 2 * ICONS_ROOM}
      />
      <AiClientIcons {...ICONS} size={ICON_SIZE} gap={ICON_GAP} />
      {PILLS.map(({name, x, y, width}) => (
        <g key={name}>
          <Shape
            as="rect"
            pen={DRAWING_PEN.fineBox}
            x={x - width / 2}
            y={y - PILL_HEIGHT / 2}
            width={width}
            height={PILL_HEIGHT}
            rx={PILL_HEIGHT / 2}
          />
          <text className={PEN.known} x={x} y={y + 4} textAnchor="middle">
            {name}
          </text>
        </g>
      ))}
      {renderHistory(FLOW.x, FLOW.historyY)}
      <text className={PEN.name} x={FLOW.x} y={FLOW.nameY} textAnchor="middle">
        MCP-assisted flow
      </text>
    </DrawingFrame>
  );
};
