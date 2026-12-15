import {PEN} from './scene';
import {GlowDot} from '../common/GlowDot';
import {MovingPart} from '../common/MovingPart';
import {
  type Point,
  type WayPoint,
  switchMotion,
  wayMotion,
} from '../common/movingDrawing';
import {CASE_DRAWING_BOX} from '../constants';

interface SignalProps {
  /** The way it runs, as the points it turns at */
  way: readonly Point[];
  /** Where along its way it is, at each moment it starts or stops moving */
  wayPoints: readonly WayPoint[];
  /** The moments it shows and hides: it shows at the first, hides at the next, and so on */
  flips: readonly number[];
  /** Whether it shows before the drawing plays, at the start of its way */
  showsFirst?: boolean;
  playLength: number;
}

/** How far the signal's glow reaches from its middle, with room for its halo */
const SIGNAL_REACH = 8;

/**
 * A small dot that runs along a line while the drawing plays, with a soft
 * glow around it. It sits at the start of its way, and moves from there, so
 * before the drawing plays it waits where its way starts.
 */
export const Signal = ({
  way,
  wayPoints,
  flips,
  showsFirst = false,
  playLength,
}: SignalProps) => {
  const [{x, y}] = way;
  return (
    <MovingPart
      box={{
        x: x - SIGNAL_REACH,
        y: y - SIGNAL_REACH,
        width: SIGNAL_REACH * 2,
        height: SIGNAL_REACH * 2,
      }}
      parent={CASE_DRAWING_BOX}
      motions={[
        wayMotion(way, wayPoints, playLength),
        switchMotion(flips, showsFirst, playLength),
      ]}
      playLength={playLength}
    >
      <g transform={`translate(${x} ${y})`}>
        <GlowDot dotClassName={PEN.signal} glowClassName={PEN.signalGlow} />
      </g>
    </MovingPart>
  );
};
