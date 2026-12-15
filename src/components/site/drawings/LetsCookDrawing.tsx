import {COMPACT_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';
import {
  ArrowHeadDirection,
  DRAWING_PEN,
  arrowHeadPath,
} from './common/drawingPen';
import {
  drawCircle,
  drawLabel,
  drawPath,
  drawRect,
  drawRightArrow,
  drawScribble,
} from './common/projectPen';

/** The list's three rows, top to bottom: a dish, a film and a thing to do */
const LIST_ROWS_Y = [110, 144, 180];

/** A person, as a head and shoulders, in indigo or in umber. */
const drawPerson = (centreX: number, className: string) => (
  <>
    {drawCircle(centreX, 130, 13, className)}
    {drawPath(`M${centreX - 24} 176a24 22 0 0 1 48 0Z`, className)}
  </>
);

/** A bowl seen from the side, its rim from `left` along `top`. */
const drawBowl = (left: number, top: number) =>
  drawPath(`M${left} ${top}H${left + 20}A10 9 0 0 1 ${left} ${top}Z`);

/** A small screen playing a film. */
const drawScreen = (left: number, top: number) => (
  <>
    {drawRect(left, top, 20, 14, DRAWING_PEN.box, 2)}
    {drawPath(
      `M${left + 7.5} ${top + 3.5}L${left + 14} ${top + 7}L${left + 7.5} ${top + 10.5}Z`,
      DRAWING_PEN.softSolid,
    )}
  </>
);

/** A mini program where two people keep a private list of dishes, films and things to do. */
export const LetsCookDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...COMPACT_DRAWING_CANVAS}>
    {/* Two people, each with what they want to add in a bubble over their head */}
    {drawPerson(84, DRAWING_PEN.indigo)}
    {drawPerson(316, DRAWING_PEN.umber)}
    {drawRect(62, 72, 44, 30, DRAWING_PEN.quietBox, 8)}
    {drawBowl(74, 84)}
    {drawPath(
      'M80 80q1.5 -2.5 0 -5M88 80q1.5 -2.5 0 -5',
      DRAWING_PEN.quietLine,
    )}
    {drawCircle(92, 108, 2, DRAWING_PEN.quietBox)}
    {drawRect(294, 72, 44, 30, DRAWING_PEN.quietBox, 8)}
    {drawScreen(306, 80)}
    {drawCircle(308, 108, 2, DRAWING_PEN.quietBox)}
    {/* Both add to the one list */}
    {drawRightArrow(114, 160, 140)}
    {drawPath('M286 160H260')}
    {drawPath(arrowHeadPath(260, 160, ArrowHeadDirection.Left))}
    {/* The mini program: a list for two, locked */}
    {drawRect(146, 40, 108, 222, DRAWING_PEN.box, 14)}
    {drawRect(186, 48, 28, 4, DRAWING_PEN.wash, 2)}
    {drawLabel(160, 76, 'FOR TWO')}
    {drawRect(228, 67, 12, 9, DRAWING_PEN.softSolid, 1.5)}
    {drawPath('M230.5 67V64a3.5 3.5 0 0 1 7 0V67')}
    {drawPath('M158 86H242', DRAWING_PEN.quietLine)}
    {/* Its rows: a dish, a film and a flag, each with a circle to tick, the dish ticked */}
    {drawBowl(158, 106)}
    {drawPath(
      'M164 101q1.5 -2.5 0 -5M171 101q1.5 -2.5 0 -5',
      DRAWING_PEN.quietLine,
    )}
    {drawScreen(158, 137)}
    {drawPath('M161 190V170')}
    {drawPath('M161 171L176 175.5L161 180')}
    {LIST_ROWS_Y.map(rowY => (
      <g key={rowY}>
        {drawScribble(186, rowY, 4)}
        {drawCircle(238, rowY, 5, DRAWING_PEN.quietBox)}
      </g>
    ))}
    {drawPath('M235.5 110L237.3 112L240.7 107.5')}
    {/* The button that adds a new one */}
    {drawRect(158, 220, 84, 24, DRAWING_PEN.wash, 12)}
    {drawPath('M200 226V238M194 232H206')}
  </DrawingFrame>
);
