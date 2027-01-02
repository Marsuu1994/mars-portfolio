import type {CSSProperties} from 'react';
import {fireworkColour} from '@/components/ui/fireworks/fireworkGeometry';
import {DRAWING_PEN} from '../common/drawingPen';
import {COMPACT_DRAWING_CANVAS} from '../constants';
import {DrawingFrame} from '../DrawingFrame';
import type {DrawingProps} from '../drawingProps';
import {FIREWORK_FRAMES} from './frames';

/** The firework's blue, in the colours the page draws its fireworks in */
const BLUE = {hue: 212, saturation: 55, lightness: 47};
const COLOURS = {
  '--firework': fireworkColour(BLUE, false),
  '--firework-ink': fireworkColour(BLUE, true),
} as CSSProperties;

const PEN = {
  stroke:
    'fill-none stroke-(--firework) ink:stroke-(--firework-ink) [stroke-linecap:round] [stroke-linejoin:round]',
  head: 'fill-(--firework) ink:fill-(--firework-ink) stroke-none',
  tick: 'fill-none stroke-ink-muted stroke-1',
  time: 'fill-ink-muted font-mono text-[9.5px] font-medium tracking-[0.06em] [text-anchor:middle]',
};

/** Where the five moments stand, and how much bigger than on the page they are drawn */
const FIRST_X = 44;
const GAP = 78;
const MIDDLE_Y = 138;
const SCALE = 2.05;
/** The line of time under them */
const TIME_LINE_Y = 226;
const TICK = 4;
const TIME_BASELINE = 246;

/** One firework of the page's, at five moments: it climbs, bursts, holds and fades. */
export const FireworkLifeDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...COMPACT_DRAWING_CANVAS}>
    <path d={`M24 ${TIME_LINE_Y}H376`} className={DRAWING_PEN.quietLine} />
    <g style={COLOURS}>
      {FIREWORK_FRAMES.map(({time, strokes}, index) => {
        const middleX = FIRST_X + GAP * index;
        return (
          <g key={time}>
            <g transform={`translate(${middleX} ${MIDDLE_Y}) scale(${SCALE})`}>
              {strokes.map(({path, opacity, width}) => (
                <path
                  key={path}
                  d={path}
                  className={width > 0 ? PEN.stroke : PEN.head}
                  strokeWidth={width || undefined}
                  opacity={opacity}
                />
              ))}
            </g>
            <path
              d={`M${middleX} ${TIME_LINE_Y - TICK}V${TIME_LINE_Y + TICK}`}
              className={PEN.tick}
            />
            <text x={middleX} y={TIME_BASELINE} className={PEN.time}>
              {time}
            </text>
          </g>
        );
      })}
    </g>
  </DrawingFrame>
);
