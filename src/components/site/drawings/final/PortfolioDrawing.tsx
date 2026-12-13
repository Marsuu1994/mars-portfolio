import {SKETCH_CANVAS} from '../constants';
import {DrawingFrame} from '../DrawingFrame';
import type {DrawingProps} from '../drawingProps';
import {SKETCH} from '../common/sketchStyles';
import {
  drawBurst,
  drawCircle,
  drawLabel,
  drawPath,
  drawRect,
} from '../common/projectPen';

/** The rail's dots, top to bottom: the ones passed, then the current one */
const PASSED_DOTS_Y = [104, 131.5];
const CURRENT_DOT_Y = 159;
const COMING_DOTS_Y = [186.5, 214];
/** The window's three buttons, left to right */
const WINDOW_BUTTONS_X = [56, 66, 76];

/** This site: a sheet on a desk, with its header, a display box and the rail. */
export const PortfolioDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...SKETCH_CANVAS}>
    {/* The browser window, and the desk inside it */}
    {drawRect(44, 40, 312, 222, SKETCH.quietBox, 6)}
    {drawPath('M44 58H356', SKETCH.quietLine)}
    {WINDOW_BUTTONS_X.map(buttonX => (
      <g key={buttonX}>{drawCircle(buttonX, 49, 2.6, SKETCH.quietBox)}</g>
    ))}
    {drawRect(45, 59, 310, 202, SKETCH.wash, 0)}
    {/* The sheet, its header with the red dot, the links and the seal */}
    {drawRect(132, 59, 136, 202, SKETCH.box, 0)}
    {drawPath('M132 76H268', SKETCH.quietLine)}
    {drawCircle(142, 67.5, 2.6, SKETCH.accent)}
    {drawPath('M196 67.5H204M210 67.5H218M224 67.5H232', SKETCH.quietLine)}
    {drawRect(250, 62, 11, 11, SKETCH.accent, 1.5, -4)}
    {/* A title, a tagline, and two display boxes */}
    {drawRect(144, 90, 56, 8, SKETCH.softSolid, 1)}
    {drawPath('M144 108H226', SKETCH.quietLine)}
    {drawRect(144, 120, 112, 86, SKETCH.quietBox, 2)}
    {drawPath('M144 130H256', SKETCH.quietLine)}
    {drawCircle(150, 125, 1.7, SKETCH.accent)}
    {drawRect(148, 134, 104, 48, SKETCH.wash, 1)}
    {drawPath('M150 192H196', SKETCH.quietLine)}
    {drawPath('M236 192H250', SKETCH.quietLine)}
    {drawRect(144, 216, 112, 45, SKETCH.quietBox, 2)}
    {drawPath('M144 226H256', SKETCH.quietLine)}
    {drawCircle(150, 221, 1.7, SKETCH.accent)}
    {/* The rail, filled down to the current section */}
    {drawPath('M304 104V214', SKETCH.quietLine)}
    {drawPath('M304 104V159')}
    {PASSED_DOTS_Y.map(dotY => (
      <g key={dotY}>{drawCircle(304, dotY, 2.4, SKETCH.softSolid)}</g>
    ))}
    {drawCircle(304, CURRENT_DOT_Y, 3.4, SKETCH.softSolid)}
    {COMING_DOTS_Y.map(dotY => (
      <g key={dotY}>{drawCircle(304, dotY, 2.4, SKETCH.quietBox)}</g>
    ))}
    {/* Pencil fireworks on the desk */}
    {drawBurst(84, 104, 12, SKETCH.indigoSpark)}
    {drawBurst(98, 206, 9, SKETCH.umberSpark)}
    {drawBurst(332, 84, 8, SKETCH.umberSpark)}
    {drawBurst(334, 236, 11, SKETCH.indigoSpark)}
    {drawLabel(56, 36, 'THIS SITE')}
  </DrawingFrame>
);
