import {AFTER_LABEL, BEFORE_LABEL} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';
import {
  HeadDirection,
  PEN,
  drawBox,
  drawDownArrow,
  drawHead,
  drawLines,
  drawPath,
  drawRect,
  drawRightArrow,
  drawShifted,
  drawText,
  FIGURE_CANVAS,
  PHONE_FIGURE_WIDTH,
  type Caption,
} from './common/figurePen';
import {Shape} from './common/Shape';

/** Jarvis: ten-plus nested layers, migrated from the leaves up into a flat tree */
const JARVIS_FIGURE = {
  innermost: 'panel',
  addPanelTitle: 'To add one panel:',
  addPanelSteps: [
    '· a backend config change',
    '· a production database script, run by SRE',
    '· new access rules in the backend',
  ],
  beforeCaption: [
    '10+ nested layers.',
    'Nobody wanted to touch it.',
  ] as Caption,
  root: 'App',
  branch: 'Dashboard',
  direction: 'leaves first',
  migrated: 'React',
  notYet: 'Angular, not yet',
  afterNote: [
    'Both run in one app. No downtime, no UX change,',
    'no API change: panels handed out in parallel.',
  ],
} as const;

/** How many layers the Before nests */
const LAYER_COUNT = 11;
/** The leaf panels of the After, left to right: the first four are React already */
const PANEL_XS = [356, 402, 448, 500, 546, 592];
const MIGRATED_PANELS = 4;

const {
  innermost,
  addPanelTitle,
  addPanelSteps,
  beforeCaption,
  root,
  branch,
  direction,
  migrated,
  notYet,
  afterNote,
} = JARVIS_FIGURE;

/** Before: ten-plus nested layers, and what one more panel took. */
const drawBefore = (isNarrow: boolean) => (
  <>
    {drawText(24, 26, BEFORE_LABEL, PEN.tag)}
    {Array.from({length: LAYER_COUNT}, (_, i) => (
      <rect
        key={i}
        className={PEN.nest}
        x={24 + i * 9}
        y={44 + i * 8}
        width={236 - i * 18}
        height={178 - i * 16}
        rx={2}
      />
    ))}
    {drawRect(123, 124, 38, 18, PEN.solid)}
    {drawText(142, 137, innermost, PEN.onSolid, 'middle')}
    {drawText(24, 246, addPanelTitle, PEN.heading)}
    {drawLines(24, 266, addPanelSteps, PEN.word, 18)}
    {isNarrow
      ? drawLines(24, 330, beforeCaption, PEN.caption, 16)
      : drawText(24, 330, beforeCaption.join(' '), PEN.caption)}
  </>
);

/** After: a flat tree, its leaves migrated first. */
const drawAfter = () => (
  <>
    {drawText(360, 26, AFTER_LABEL, PEN.tag)}
    {drawBox(440, 44, 110, 28, root)}
    {drawBox(372, 118, 110, 28, branch)}
    {drawBox(508, 118, 110, 28, branch)}
    {drawPath('M495 72V95H427V118M495 95H563V118')}
    {drawPath('M427 146V170H376V196M427 170H422V196M427 170H468V196')}
    {drawPath('M563 146V170H520V196M563 170H566V196M563 170H612V196')}
    {PANEL_XS.map((left, index) => (
      <Shape
        as="rect"
        key={left}
        pen={index < MIGRATED_PANELS ? PEN.solid : PEN.dashedBox}
        x={left}
        y={196}
        width={40}
        height={24}
        rx={2.5}
      />
    ))}
    {drawPath('M634 230V62', PEN.wayDotted)}
    {drawHead(634, 60, HeadDirection.Up)}
    {drawText(624, 248, direction, PEN.direction, 'end')}
    {drawRect(360, 272, 12, 12, PEN.solid)}
    {drawText(380, 282, migrated)}
    {drawRect(440, 272, 12, 12, PEN.dashedBox)}
    {drawText(460, 282, notYet)}
    {drawLines(360, 312, afterNote, PEN.word, 18)}
  </>
);

/** The App case's complexity figure: Jarvis, before and after. */
export const JarvisFigure = ({label}: DrawingProps) => (
  <DrawingFrame
    label={label}
    {...FIGURE_CANVAS}
    phone={{
      width: PHONE_FIGURE_WIDTH,
      height: 720,
      content: (
        <>
          {drawShifted(-12, 0, drawBefore(true))}
          {drawDownArrow(356, 378)}
          {drawShifted(-344, 382, drawAfter())}
        </>
      ),
    }}
  >
    <>
      {drawBefore(false)}
      {drawRightArrow(300, 342)}
      {drawAfter()}
    </>
  </DrawingFrame>
);
