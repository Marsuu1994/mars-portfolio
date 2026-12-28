/**
 * What the drawings that move share: the two ways such a drawing is drawn,
 * and how its moving parts' motion is written down. A moving part is an
 * HTML element laid over the drawing (`MovingPart`, `MovingGroup`), moved by
 * the Web Animations API on `transform` and `opacity` alone, so the browser's
 * compositor plays it without the page's main thread. Every motion runs over
 * the whole play, from one start, and repeats with it, so they stay in step.
 */

/** The two ways a drawing that moves is drawn */
export enum SceneKind {
  /** The drawing that plays: its still parts, and its moving parts laid over them */
  Playing = 'playing',
  /** The still frame shown under reduced motion */
  Still = 'still',
}

/** Whether a kind of drawing moves: only the playing one has moving parts */
export const isPlaying = (kind: SceneKind) => {
  switch (kind) {
    case SceneKind.Playing:
      return true;
    case SceneKind.Still:
      return false;
    default: {
      const unhandled: never = kind;
      throw new Error(`Unknown scene kind: ${String(unhandled)}`);
    }
  }
};

/** A point on a drawing's canvas, in its own units */
export interface Point {
  x: number;
  y: number;
}

/** A rectangle on a drawing's canvas, in its own units */
export interface Box extends Point {
  width: number;
  height: number;
}

/**
 * Where a moving part is, against where it was drawn: moved by `x` and `y`
 * in the drawing's units, turned and scaled about its origin, and turned in
 * depth about its origin's level line (`rotateX`) or upright line
 * (`rotateY`). Whatever is left out is as drawn.
 */
export interface Placement {
  x?: number;
  y?: number;
  rotate?: number;
  scaleX?: number;
  scaleY?: number;
  rotateX?: number;
  rotateY?: number;
}

/** What a motion changes: the only two the compositor plays alone */
export enum MotionProperty {
  Transform = 'transform',
  Opacity = 'opacity',
}

/** A value a motion reaches at a moment, in seconds from the play's start, and how it moves on to the next */
export interface MotionStep<Value> {
  at: number;
  value: Value;
  /** The curve to the next step, as CSS writes it */
  easing: string;
}

/** One motion of a moving part, over the whole play */
export type Motion =
  | {property: MotionProperty.Opacity; steps: readonly MotionStep<number>[]}
  | {
      property: MotionProperty.Transform;
      steps: readonly MotionStep<Placement>[];
    };

/** The curve every eased move of the drawings takes: its two control points */
const DRAWING_EASE_POINTS = [0.45, 0, 0.2, 1] as const;
export const DRAWING_EASE = `cubic-bezier(${DRAWING_EASE_POINTS.join(', ')})`;
/** A move at an even pace */
export const LINEAR = 'linear';
/** A change at once, when the next step is reached */
export const AT_ONCE = 'step-end';

/** `values`, each reached at its moment in `moments`, moving between them on `easing` */
export const stepsOf = <Value>(
  values: readonly Value[],
  moments: readonly number[],
  easing = DRAWING_EASE,
): MotionStep<Value>[] =>
  values.map((value, index) => ({at: moments[index], value, easing}));

/** An opacity motion through `values` at `moments`, eased */
export const fadeMotion = (
  values: readonly number[],
  moments: readonly number[],
  easing = DRAWING_EASE,
): Motion => ({
  property: MotionProperty.Opacity,
  steps: stepsOf(values, moments, easing),
});

/** A transform motion through `placements` at `moments`, eased */
export const moveMotion = (
  placements: readonly Placement[],
  moments: readonly number[],
  easing = DRAWING_EASE,
): Motion => ({
  property: MotionProperty.Transform,
  steps: stepsOf(placements, moments, easing),
});

/**
 * An opacity that switches between shown and hidden at once at `flips`,
 * starting shown or hidden as `showsFirst` says, over a play of `playLength`.
 */
export const switchMotion = (
  flips: readonly number[],
  showsFirst: boolean,
  playLength: number,
): Motion => {
  const first = showsFirst ? 1 : 0;
  const values = [0, ...flips].map((_moment, index) =>
    index % 2 === 0 ? first : 1 - first,
  );
  return fadeMotion(
    [...values, values[values.length - 1]],
    [0, ...flips, playLength],
    AT_ONCE,
  );
};

/** The length of the way through `points`, and how far along it each point is */
export const distancesAlong = (points: readonly Point[]) =>
  points.reduce<number[]>(
    (distances, {x, y}, index) =>
      index === 0
        ? [0]
        : [
            ...distances,
            distances[index - 1] +
              Math.hypot(x - points[index - 1].x, y - points[index - 1].y),
          ],
    [],
  );

/** The point `distance` along the way through `points`, whose distances along it are `distances` */
export const pointAlong = (
  points: readonly Point[],
  distances: readonly number[],
  distance: number,
): Point => {
  const last = points.length - 1;
  const after = distances.findIndex(along => along >= distance);
  if (after <= 0) return after === 0 ? points[0] : points[last];
  const before = after - 1;
  const span = distances[after] - distances[before];
  const share = span === 0 ? 0 : (distance - distances[before]) / span;
  return {
    x: points[before].x + (points[after].x - points[before].x) * share,
    y: points[before].y + (points[after].y - points[before].y) * share,
  };
};

/** How far along its way a part is, as a share of the way, at a moment in seconds */
export interface WayPoint {
  at: number;
  share: number;
}

/**
 * A part that runs at an even pace along the straight lines through `way`,
 * from its start: where it is at each way point, and at every corner it
 * passes in between, as moves from where it was drawn, at the start.
 */
export const wayMotion = (
  way: readonly Point[],
  wayPoints: readonly WayPoint[],
  playLength: number,
): Motion => {
  const distances = distancesAlong(way);
  const length = distances[distances.length - 1];
  const [{x: startX, y: startY}] = way;
  const timed = [
    {at: 0, share: 0},
    ...wayPoints,
    {at: playLength, share: wayPoints[wayPoints.length - 1].share},
  ];
  const steps = timed.flatMap(({at, share}, index): WayPoint[] => {
    if (index === 0) return [{at, share}];
    const {at: fromAt, share: fromShare} = timed[index - 1];
    // Each corner it passes on the way here, reached in proportion to the distance
    const corners = distances
      .map(along => along / length)
      .filter(cornerShare =>
        share > fromShare
          ? cornerShare > fromShare && cornerShare < share
          : cornerShare < fromShare && cornerShare > share,
      )
      .map(cornerShare => ({
        at:
          fromAt +
          ((cornerShare - fromShare) / (share - fromShare)) * (at - fromAt),
        share: cornerShare,
      }));
    return [...corners, {at, share}];
  });
  return moveMotion(
    steps.map(({share}) => {
      const {x, y} = pointAlong(way, distances, share * length);
      return {x: x - startX, y: y - startY};
    }),
    steps.map(({at}) => at),
    LINEAR,
  );
};

/** A cubic Bézier curve: where it starts, its two control points, and where it ends */
export type Cubic = readonly [Point, Point, Point, Point];

/** A point as an SVG path writes it */
const pathPoint = ({x, y}: Point) => `${x} ${y}`;

/** A curve of cubic segments, end to end, as an SVG path */
export const pathOf = (curve: readonly Cubic[]) =>
  curve
    .map(
      ([start, control, otherControl, end], index) =>
        `${index === 0 ? `M${pathPoint(start)}` : ''}C${[control, otherControl, end].map(pathPoint).join(' ')}`,
    )
    .join('');

/** A point on a cubic, at `progress` from 0 to 1, and which way the curve heads there, in degrees */
const onCubic = (
  [start, control, otherControl, end]: Cubic,
  progress: number,
) => {
  const rest = 1 - progress;
  const at = (pick: (point: Point) => number) =>
    rest * rest * rest * pick(start) +
    3 * rest * rest * progress * pick(control) +
    3 * rest * progress * progress * pick(otherControl) +
    progress * progress * progress * pick(end);
  const heading = (pick: (point: Point) => number) =>
    3 * rest * rest * (pick(control) - pick(start)) +
    6 * rest * progress * (pick(otherControl) - pick(control)) +
    3 * progress * progress * (pick(end) - pick(otherControl));
  const {x: dx, y: dy} = {
    x: heading(point => point.x),
    y: heading(point => point.y),
  };
  return {
    x: at(point => point.x),
    y: at(point => point.y),
    angle: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
};

/** How finely a curve is measured along its length, in points a segment */
const CURVE_SAMPLES = 48;
/** How many steps a part takes along a curve: enough that its straight steps read as the curve */
const CURVE_STEPS = 24;

/** The drawings' ease (`DRAWING_EASE`) at a share of a move's time: how far the move has got */
export const drawingEaseAt = (time: number) => {
  const [firstX, firstY, secondX, secondY] = DRAWING_EASE_POINTS;
  const curve = (progress: number, first: number, second: number) =>
    3 * (1 - progress) * (1 - progress) * progress * first +
    3 * (1 - progress) * progress * progress * second +
    progress * progress * progress;
  // Find where the curve's x is `time`, by halving
  let low = 0;
  let high = 1;
  for (let round = 0; round < 30; round += 1) {
    const middle = (low + high) / 2;
    if (curve(middle, firstX, secondX) < time) low = middle;
    else high = middle;
  }
  return curve((low + high) / 2, firstY, secondY);
};

/**
 * A part that moves along `curve` from its start, eased, between `from` and
 * `to` seconds of a play of `playLength`, waiting at either end, and turned
 * to head the way the curve does when `turns` says so: its moves from where
 * it was drawn, at the curve's start.
 */
export const curveMotion = (
  curve: readonly Cubic[],
  from: number,
  to: number,
  playLength: number,
  turns: boolean,
): Motion => {
  // The curve, measured: points along it, and how far along each is
  const samples = curve.flatMap((cubic, index) =>
    Array.from({length: CURVE_SAMPLES + 1}, (_, step) =>
      onCubic(cubic, step / CURVE_SAMPLES),
    ).slice(index === 0 ? 0 : 1),
  );
  const distances = distancesAlong(samples);
  const length = distances[distances.length - 1];
  const [{x: startX, y: startY, angle: startAngle}] = samples;
  // Its heading, unwound so a turn never goes the long way round
  let lastAngle = startAngle;
  const placeAt = (share: number): Placement => {
    const distance = share * length;
    const index = Math.max(
      0,
      distances.findIndex(along => along >= distance),
    );
    const {x, y} = pointAlong(samples, distances, distance);
    let angle = samples[index].angle;
    while (angle - lastAngle > 180) angle -= 360;
    while (angle - lastAngle < -180) angle += 360;
    lastAngle = angle;
    return {
      x: x - startX,
      y: y - startY,
      ...(turns ? {rotate: Number(angle.toFixed(2))} : {}),
    };
  };
  const shares = Array.from({length: CURVE_STEPS + 1}, (_, step) =>
    drawingEaseAt(step / CURVE_STEPS),
  );
  const placements = shares.map(placeAt);
  const moments = shares.map(
    (_share, step) => from + ((to - from) * step) / CURVE_STEPS,
  );
  return moveMotion(
    [placements[0], ...placements, placements[placements.length - 1]],
    [0, ...moments, playLength],
    LINEAR,
  );
};
