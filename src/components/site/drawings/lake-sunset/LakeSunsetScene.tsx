import {DRAWING_PEN} from '../common/drawingPen';
import {DrawingLayer} from '../common/DrawingLayer';
import {firmPen} from '../common/firmLine';
import {type SceneKind, isPlaying} from '../common/movingDrawing';
import {MovingPart} from '../common/MovingPart';
import {Shape} from '../common/Shape';
import {COMPACT_DRAWING_CANVAS} from '../constants';
import {
  CANVAS_BOX,
  GROUND,
  HORIZON_Y,
  HOUSE,
  RIPPLES,
  SHORE,
  STILL_SUN_RISE,
  SUN,
  SUN_BOX,
  WINDOW_PANE,
  ripplePath,
} from './geometry';
import {SunGlow} from './SunGlow';
import {
  PLAY_LENGTH,
  SUN_MOTION,
  WINDOW_MOTION,
  shimmerMotion,
} from './timeline';

/** What this drawing adds to the drawing pen */
const PEN = {
  sun: firmPen('fill-card stroke-line', 1.9),
  ripple: firmPen('fill-none stroke-line', 1.6, '[stroke-linecap:round]'),
  /** The window, dark and lit */
  window: firmPen('fill-card stroke-line', 1.1),
  litWindow: firmPen('fill-line-halo stroke-line', 1.1),
  door: firmPen('fill-none stroke-line', 1.1, '[stroke-linecap:round]'),
};
/** The water and the lit window glow over a wider area than a firm line does */
const RIPPLE_GLOW = {reach: 1.7, strength: 1.9};
const WINDOW_GLOW = {reach: 2.6, strength: 2.2};

/** The corner of the window's pane */
const PANE_RADIUS = 1;
/** Room round a moving part's shapes for their glow */
const MARGIN = 20;

/** The sun, with its gold, its centre on the horizon */
const renderSun = () => (
  <>
    <SunGlow />
    <circle
      cx={SUN.x}
      cy={SUN.y}
      r={SUN.radius}
      className={DRAWING_PEN.paper}
    />
    <Shape as="circle" cx={SUN.x} cy={SUN.y} r={SUN.radius} pen={PEN.sun} />
  </>
);

/** The water hides what of the sun is under the horizon */
const renderWater = () => (
  <>
    <rect
      x={0}
      y={HORIZON_Y}
      width={CANVAS_BOX.width}
      height={CANVAS_BOX.height - HORIZON_Y}
      className={DRAWING_PEN.paper}
    />
    <Shape
      as="path"
      d={`M0 ${HORIZON_Y}H${CANVAS_BOX.width}`}
      pen={DRAWING_PEN.fineLine}
    />
  </>
);

const renderRipple = (ripple: (typeof RIPPLES)[number]) => (
  <Shape as="path" d={ripplePath(ripple)} pen={PEN.ripple} glow={RIPPLE_GLOW} />
);

/** The near shore, and the house on it with its window dark */
const renderShore = () => (
  <>
    <path d={`${SHORE}H0Z`} className={DRAWING_PEN.paper} />
    <Shape as="path" d={SHORE} pen={DRAWING_PEN.line} />
    <path d={GROUND} className={DRAWING_PEN.quietLine} />
    <path d={HOUSE.shape} className={DRAWING_PEN.paper} />
    <Shape as="path" d={HOUSE.walls} pen={DRAWING_PEN.line} />
    <Shape as="path" d={HOUSE.roof} pen={DRAWING_PEN.line} />
    <Shape as="path" d={HOUSE.chimney} pen={DRAWING_PEN.line} />
    <Shape as="path" d={HOUSE.door} pen={PEN.door} />
    <Shape as="rect" {...WINDOW_PANE} rx={PANE_RADIUS} pen={PEN.window} />
  </>
);

const renderLitWindow = () => (
  <Shape
    as="rect"
    {...WINDOW_PANE}
    rx={PANE_RADIUS}
    pen={PEN.litWindow}
    glow={WINDOW_GLOW}
  />
);

interface LakeSunsetSceneProps {
  kind: SceneKind;
}

/** The lake sunset's shapes, from back to front: playing, or its still frame */
export const LakeSunsetScene = ({kind}: LakeSunsetSceneProps) => {
  if (!isPlaying(kind)) {
    return (
      <>
        <g transform={`translate(0 ${STILL_SUN_RISE})`}>{renderSun()}</g>
        {renderWater()}
        {RIPPLES.map(ripple => (
          <g key={ripple.y}>{renderRipple(ripple)}</g>
        ))}
        {renderShore()}
        {renderLitWindow()}
      </>
    );
  }
  return (
    <>
      <MovingPart
        box={SUN_BOX}
        parent={CANVAS_BOX}
        motions={[SUN_MOTION]}
        playLength={PLAY_LENGTH}
      >
        {renderSun()}
      </MovingPart>
      <DrawingLayer canvas={COMPACT_DRAWING_CANVAS}>
        {renderWater()}
      </DrawingLayer>
      {RIPPLES.map(({y: top, length}, index) => (
        <MovingPart
          key={top}
          box={{
            x: SUN.x - length / 2 - MARGIN,
            y: top - MARGIN,
            width: length + MARGIN * 2,
            height: MARGIN * 2,
          }}
          parent={CANVAS_BOX}
          motions={[shimmerMotion(index)]}
          playLength={PLAY_LENGTH}
        >
          {renderRipple({y: top, length})}
        </MovingPart>
      ))}
      <DrawingLayer canvas={COMPACT_DRAWING_CANVAS}>
        {renderShore()}
      </DrawingLayer>
      <MovingPart
        box={{
          x: WINDOW_PANE.x - MARGIN,
          y: WINDOW_PANE.y - MARGIN,
          width: WINDOW_PANE.width + MARGIN * 2,
          height: WINDOW_PANE.height + MARGIN * 2,
        }}
        parent={CANVAS_BOX}
        motions={[WINDOW_MOTION]}
        playLength={PLAY_LENGTH}
      >
        {renderLitWindow()}
      </MovingPart>
    </>
  );
};
