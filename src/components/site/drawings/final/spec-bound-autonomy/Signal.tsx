import {PEN} from './scene';
import {keyTimesOf, smilTiming, switchesAt} from './timeline';

/** A point on the drawing's canvas */
export interface Point {
  x: number;
  y: number;
}

/** How far along its way a signal is, as a share of the way, at a moment in seconds */
export interface WayPoint {
  at: number;
  share: number;
}

interface SignalProps {
  /** The way it runs, as the points it turns at */
  way: readonly Point[];
  /** Where along its way it is, at each moment it starts or stops moving */
  wayPoints: readonly WayPoint[];
  /** The moments it shows and hides: it shows at the first, hides at the next, and so on */
  flips: readonly number[];
  /** Whether it shows before the drawing plays, at the start of its way */
  showsFirst?: boolean;
  /** The ink signal that carries the spec, rather than a red one */
  ink?: boolean;
  playLength: number;
}

/** The signal's dot, and its glow */
const SIGNAL_RADIUS = 3.3;
const GLOW_RADIUS = 6.5;

/**
 * A small dot that runs along a line while the drawing plays (spec MO-8),
 * with a soft glow around it. It sits at the start of its way, and moves
 * from there, so before the drawing plays it waits where its way starts.
 */
export const Signal = ({
  way,
  wayPoints,
  flips,
  showsFirst = false,
  ink = false,
  playLength,
}: SignalProps) => {
  const [{x: startX, y: startY}] = way;
  // Its way, measured from where it starts
  const path = way
    .map(
      ({x, y}, index) =>
        `${index === 0 ? 'M' : 'L'}${x - startX} ${y - startY}`,
    )
    .join('');
  const timing = smilTiming(playLength);
  const shows = showsFirst ? 1 : 0;
  // From its start, through each way point, to where it is at the end
  const shares = [0, ...wayPoints.map(({share}) => share)];
  const moments = [0, ...wayPoints.map(({at}) => at)];
  return (
    <g transform={`translate(${startX} ${startY})`}>
      <g opacity={shows}>
        <animateMotion
          {...timing}
          path={path}
          calcMode="linear"
          keyPoints={[...shares, shares[shares.length - 1]]
            .map(share => share.toFixed(4))
            .join(';')}
          keyTimes={keyTimesOf([...moments, playLength], playLength)}
        />
        <animate
          {...timing}
          attributeName="opacity"
          {...switchesAt(flips, shows, playLength)}
        />
        <circle
          className={ink ? PEN.inkSignalGlow : PEN.signalGlow}
          r={GLOW_RADIUS}
        />
        <circle
          className={ink ? PEN.inkSignal : PEN.signal}
          r={SIGNAL_RADIUS}
        />
      </g>
    </g>
  );
};
