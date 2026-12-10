import {SketchFrame} from './SketchFrame';
import type {DrawingProps} from './drawingProps';
import {SKETCH} from './common/sketchStyles';
import {
  drawCircle,
  drawLabel,
  drawPath,
  drawRect,
  drawRightArrow,
  drawScribble,
} from './common/projectPen';

/** The diary's lines of handwriting: each one's height on the page and its length in bumps */
const DIARY_LINES = [
  {y: 106, bumps: 8},
  {y: 122, bumps: 9},
  {y: 138, bumps: 7},
  {y: 154, bumps: 8},
  {y: 170, bumps: 5},
  {y: 186, bumps: 8},
  {y: 202, bumps: 6},
  {y: 218, bumps: 3},
];

/** Concept sketch: a diary page, turned into a painting on an easel. */
export const DiarySketch = ({label}: DrawingProps) => (
  <SketchFrame label={label}>
    {/* The diary page, with its margin, its date and its handwriting */}
    {drawLabel(52, 58, 'DIARY')}
    {drawRect(52, 66, 124, 170, SKETCH.box)}
    {drawPath('M64 66V236', SKETCH.quietLine)}
    {drawLabel(74, 88, 'OCT 12')}
    {DIARY_LINES.map(({y, bumps}) => (
      <g key={y}>{drawScribble(76, y, bumps)}</g>
    ))}
    {drawRightArrow(190, 150, 226)}
    {/* The easel, and the painting on it: a sun over the hills */}
    {drawLabel(240, 58, 'PAINTING')}
    {drawPath('M262 178L248 248M334 178L348 248M298 178V242M256 214H340')}
    {drawRect(240, 66, 116, 112, SKETCH.box, 2)}
    {drawCircle(326, 94, 10, SKETCH.umber)}
    {drawPath('M241 160L270 120L289 140L312 108L355 160Z', SKETCH.wash)}
    {drawPath('M241 160L270 120L289 140L312 108L355 160')}
    {drawPath('M252 168H290M302 170H344', SKETCH.quietLine)}
  </SketchFrame>
);
