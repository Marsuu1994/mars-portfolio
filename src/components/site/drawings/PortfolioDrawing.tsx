import {COMPACT_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';
import {DRAWING_PEN} from './common/drawingPen';
import {
  drawBurst,
  drawCircle,
  drawLabel,
  drawPath,
  drawRect,
} from './common/projectPen';

/** The rail's dots, top to bottom: the ones passed, then the current one */
const PASSED_DOTS_Y = [104, 131.5];
const CURRENT_DOT_Y = 159;
const COMING_DOTS_Y = [186.5, 214];
/** The window's three buttons, left to right */
const WINDOW_BUTTONS_X = [56, 66, 76];

/** This site: a sheet on a desk, with its header, a display box and the rail. */
export const PortfolioDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...COMPACT_DRAWING_CANVAS}>
    {/* The browser window, and the desk inside it */}
    {drawRect(44, 40, 312, 222, DRAWING_PEN.quietBox, 6)}
    {drawPath('M44 58H356', DRAWING_PEN.quietLine)}
    {WINDOW_BUTTONS_X.map(buttonX => (
      <g key={buttonX}>{drawCircle(buttonX, 49, 2.6, DRAWING_PEN.quietBox)}</g>
    ))}
    {drawRect(45, 59, 310, 202, DRAWING_PEN.wash, 0)}
    {/* The sheet, its header with the red dot, the links and the seal */}
    {drawRect(132, 59, 136, 202, DRAWING_PEN.box, 0)}
    {drawPath('M132 76H268', DRAWING_PEN.quietLine)}
    {drawCircle(142, 67.5, 2.6, DRAWING_PEN.accent)}
    {drawPath('M196 67.5H204M210 67.5H218M224 67.5H232', DRAWING_PEN.quietLine)}
    {drawRect(250, 62, 11, 11, DRAWING_PEN.accent, 1.5, -4)}
    {/* A title, a tagline, and two display boxes */}
    {drawRect(144, 90, 56, 8, DRAWING_PEN.softSolid, 1)}
    {drawPath('M144 108H226', DRAWING_PEN.quietLine)}
    {drawRect(144, 120, 112, 86, DRAWING_PEN.quietBox, 2)}
    {drawPath('M144 130H256', DRAWING_PEN.quietLine)}
    {drawCircle(150, 125, 1.7, DRAWING_PEN.accent)}
    {drawRect(148, 134, 104, 48, DRAWING_PEN.wash, 1)}
    {drawPath('M150 192H196', DRAWING_PEN.quietLine)}
    {drawPath('M236 192H250', DRAWING_PEN.quietLine)}
    {drawRect(144, 216, 112, 45, DRAWING_PEN.quietBox, 2)}
    {drawPath('M144 226H256', DRAWING_PEN.quietLine)}
    {drawCircle(150, 221, 1.7, DRAWING_PEN.accent)}
    {/* The rail, filled down to the current section */}
    {drawPath('M304 104V214', DRAWING_PEN.quietLine)}
    {drawPath('M304 104V159')}
    {PASSED_DOTS_Y.map(dotY => (
      <g key={dotY}>{drawCircle(304, dotY, 2.4, DRAWING_PEN.softSolid)}</g>
    ))}
    {drawCircle(304, CURRENT_DOT_Y, 3.4, DRAWING_PEN.softSolid)}
    {COMING_DOTS_Y.map(dotY => (
      <g key={dotY}>{drawCircle(304, dotY, 2.4, DRAWING_PEN.quietBox)}</g>
    ))}
    {/* Pencil fireworks on the desk */}
    {drawBurst(84, 104, 12, DRAWING_PEN.indigoSpark)}
    {drawBurst(98, 206, 9, DRAWING_PEN.umberSpark)}
    {drawBurst(332, 84, 8, DRAWING_PEN.umberSpark)}
    {drawBurst(334, 236, 11, DRAWING_PEN.indigoSpark)}
    {drawLabel(56, 36, 'THIS SITE')}
  </DrawingFrame>
);
