/**
 * The pencil fireworks' pure parts: each one's shape, colour and life, where
 * it may go off and which canvas covers it, when the next ones go off, and
 * which frames are drawn. Randomness comes in as a parameter, so a test can
 * fix it. Positions are page coordinates, so a firework travels with the page
 * as it scrolls.
 */
import {
  BURST_MS,
  CLEARANCE,
  COLOUR,
  DRAW_PADDING,
  FADE_MS,
  FRAME_MS,
  FRAME_SLACK_MS,
  HOLD_MS,
  LAUNCH_EVERY_MS,
  LAUNCH_JITTER,
  MAX_ON_SCREEN,
  PLACEMENT_TRIES,
  REACH,
  RISE_DISTANCE,
  RISE_DRIFT,
  RISE_MS,
  SHAPE,
  SPACING,
  VOLLEY_BELOW,
  VOLLEY_FILL,
  VOLLEY_STAGGER_MS,
  Width,
} from './constants';

/** A random number in [0, 1), like `Math.random` */
export type Random = () => number;

export interface Point {
  x: number;
  y: number;
}

/** A rectangle on the page: a zone fireworks may go off in, or one they avoid */
export interface Area {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A pencil line, with how far along it each point is, so it can be drawn in part */
export interface Stroke {
  points: Point[];
  lengths: number[];
  total: number;
}

export interface Hue {
  hue: number;
  saturation: number;
  lightness: number;
}

export interface Spark {
  angle: number;
  /** How far the spark flies, as a multiple of the firework's size */
  reach: number;
}

export interface Firework extends Point {
  size: number;
  hue: Hue;
  /** When it goes off, on the `performance.now()` clock */
  born: number;
  rise: number;
  riseDistance: number;
  riseDrift: number;
  /** How long it lasts, from going off to gone */
  life: number;
  /** Its burst, drawn twice: a firm pass and a fainter one beside it */
  strokes: Stroke[];
  echoes: Stroke[];
  sparks: Spark[];
}

const between = (random: Random, min: number, max: number) =>
  min + random() * (max - min);

const FULL_TURN = Math.PI * 2;

/** Any hue; yellows to cyans darker, so every colour shows on paper. */
export const randomHue = (random: Random): Hue => {
  const hue = random() * 360;
  const {from, to} = COLOUR.darkerHues;
  return {
    hue: Math.round(hue),
    saturation: COLOUR.saturation,
    lightness:
      hue > from && hue < to ? COLOUR.darkerLightness : COLOUR.lightness,
  };
};

/** The CSS colour a firework is drawn in: lighter in ink. */
export const fireworkColour = (
  {hue, saturation, lightness}: Hue,
  isInk: boolean,
) =>
  isInk
    ? `hsl(${hue}, ${Math.min(COLOUR.inkMaxSaturation, saturation + COLOUR.inkSaturation)}%, ${lightness + COLOUR.inkLightness}%)`
    : `hsl(${hue}, ${saturation}%, ${lightness}%)`;

const ring = (
  {x: centerX, y: centerY}: Point,
  radius: number,
  segments: number,
): Point[] =>
  Array.from({length: segments + 1}, (_, index) => {
    const angle = (index / segments) * FULL_TURN;
    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  });

/** A burst's lines in units of its size, centred on the origin. */
const burstShape = (random: Random): Point[][] => {
  const rays = SHAPE.minRays + Math.floor(random() * SHAPE.extraRays);
  const offset = random() * SHAPE.maxAngleOffset;
  return Array.from({length: rays}).flatMap((_, index) => {
    const angle = offset + (index / rays) * FULL_TURN;
    const end = between(random, SHAPE.rayEnd.min, SHAPE.rayEnd.max);
    const ray = [
      {
        x: Math.cos(angle) * SHAPE.rayStart,
        y: Math.sin(angle) * SHAPE.rayStart,
      },
      {x: Math.cos(angle) * end, y: Math.sin(angle) * end},
    ];
    if (index % 2 !== 0) return [ray];
    const ringCenter = {
      x: Math.cos(angle) * SHAPE.ringAt,
      y: Math.sin(angle) * SHAPE.ringAt,
    };
    return [ray, ring(ringCenter, SHAPE.ringRadius, SHAPE.ringSegments)];
  });
};

/** The points along a line, at most `step` apart. */
const subdivide = (points: Point[], step: number): Point[] => [
  points[0],
  ...points.slice(1).flatMap(({x: endX, y: endY}, index) => {
    const {x: startX, y: startY} = points[index];
    const count = Math.max(
      1,
      Math.ceil(Math.hypot(endX - startX, endY - startY) / step),
    );
    return Array.from({length: count}, (_, part) => ({
      x: startX + ((endX - startX) * (part + 1)) / count,
      y: startY + ((endY - startY) * (part + 1)) / count,
    }));
  }),
];

interface Placement extends Point {
  size: number;
  rotation: number;
}

/** A unit line placed on the page, turned, scaled and wobbled by hand. */
const placeStroke = (
  unitPoints: Point[],
  {x, y, size, rotation}: Placement,
  wobble: number,
  random: Random,
): Stroke => {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const fine = subdivide(unitPoints, SHAPE.wobbleStep);
  const driftX = between(random, -wobble, wobble);
  const driftY = between(random, -wobble, wobble);
  const points = fine.map(({x: unitX, y: unitY}, index) => {
    const along = index / Math.max(1, fine.length - 1);
    const localX =
      unitX * size +
      between(random, -wobble, wobble) * SHAPE.pointWobble +
      driftX * along;
    const localY =
      unitY * size +
      between(random, -wobble, wobble) * SHAPE.pointWobble +
      driftY * along;
    return {
      x: x + localX * cos - localY * sin,
      y: y + localX * sin + localY * cos,
    };
  });
  const lengths = points.reduce<number[]>(
    (sums, {x: pointX, y: pointY}, index) => {
      if (index === 0) return [0];
      const {x: previousX, y: previousY} = points[index - 1];
      return [
        ...sums,
        sums[index - 1] + Math.hypot(pointX - previousX, pointY - previousY),
      ];
    },
    [],
  );
  return {points, lengths, total: lengths[lengths.length - 1] || 1};
};

/** How far a firework of this size reaches, sparks included */
export const fireworkReach = (size: number) => size * REACH;

/** A new firework at `spot`, going off at `born`. */
export const createFirework = (
  spot: Point,
  size: number,
  born: number,
  random: Random,
): Firework => {
  const shape = burstShape(random);
  const placement = {
    ...spot,
    size,
    rotation: between(random, -SHAPE.maxRotation, SHAPE.maxRotation),
  };
  const wobble = Math.max(SHAPE.minWobble, size * SHAPE.wobble);
  const rise = between(random, RISE_MS.min, RISE_MS.max);
  const sparkCount = SHAPE.minSparks + Math.floor(random() * SHAPE.extraSparks);
  const sparkOffset = random() * SHAPE.maxAngleOffset;
  return {
    ...spot,
    size,
    hue: randomHue(random),
    born,
    rise,
    riseDistance: between(random, RISE_DISTANCE.min, RISE_DISTANCE.max),
    riseDrift: between(random, -RISE_DRIFT, RISE_DRIFT),
    life: rise + BURST_MS + HOLD_MS + FADE_MS,
    strokes: shape.map(points =>
      placeStroke(points, placement, wobble, random),
    ),
    echoes: shape.map(points =>
      placeStroke(points, placement, wobble * SHAPE.echoWobble, random),
    ),
    sparks: Array.from({length: sparkCount}, (_, index) => ({
      angle:
        sparkOffset +
        (index / sparkCount) * FULL_TURN +
        between(random, -SHAPE.sparkJitter, SHAPE.sparkJitter),
      reach: between(random, SHAPE.sparkReach.min, SHAPE.sparkReach.max),
    })),
  };
};

export interface ZoneLayout {
  isDesktop: boolean;
  viewportWidth: number;
  viewportHeight: number;
  scrollY: number;
  pageHeight: number;
  /** The sheet's left and right edges in the window */
  sheetLeft: number;
  sheetRight: number;
  /** The sections open to fireworks, in page coordinates */
  openAreas: Area[];
  /** The whole page rather than the window: still fireworks, under reduced motion */
  wholePage: boolean;
}

const isBigEnough = ({left, top, right, bottom}: Area) =>
  right - left > CLEARANCE.minZoneSize && bottom - top > CLEARANCE.minZoneSize;

/**
 * Where fireworks may go off, in page coordinates. Always below the header.
 * Desktop: the margins on either side of the sheet, clear of the rail, and
 * the sheet where a section is open to fireworks. Phone: the full width,
 * which has no rail.
 */
export const launchZones = ({
  isDesktop,
  viewportWidth,
  viewportHeight,
  scrollY,
  pageHeight,
  sheetLeft,
  sheetRight,
  openAreas,
  wholePage,
}: ZoneLayout): Area[] => {
  const top = (wholePage ? 0 : scrollY) + CLEARANCE.top;
  const bottom =
    (wholePage ? pageHeight : scrollY + viewportHeight) - CLEARANCE.bottom;
  if (!isDesktop) {
    return [
      {
        left: CLEARANCE.phoneEdge,
        right: viewportWidth - CLEARANCE.phoneEdge,
        top: top - CLEARANCE.phoneTopGive,
        bottom: bottom + CLEARANCE.phoneBottomGive,
      },
    ];
  }
  const margins: Area[] = [
    {
      left: CLEARANCE.windowEdge,
      right: sheetLeft - CLEARANCE.sheetGap,
      top,
      bottom,
    },
    {
      left: sheetRight + CLEARANCE.sheetGap,
      right: viewportWidth - CLEARANCE.rail,
      top,
      bottom,
    },
  ];
  const onSheet = openAreas.map(({top: openTop, bottom: openBottom}) => ({
    left: sheetLeft + CLEARANCE.sheetInset,
    right: sheetRight - CLEARANCE.sheetInset,
    top: Math.max(openTop, top),
    bottom: Math.min(openBottom, bottom),
  }));
  return [...margins, ...onSheet].filter(isBigEnough);
};

type SheetLayout = Pick<
  ZoneLayout,
  'sheetLeft' | 'sheetRight' | 'pageHeight' | 'openAreas'
>;

/**
 * The parts of the sheet a desktop firework keeps off, its rising trail
 * included: all of it, top to bottom of the page, but the sections open to
 * fireworks. In page coordinates.
 */
export const closedSheetAreas = ({
  sheetLeft,
  sheetRight,
  pageHeight,
  openAreas,
}: SheetLayout): Area[] => {
  const closed: Area[] = [];
  let from = 0;
  for (const {top, bottom} of [...openAreas].sort(
    (first, second) => first.top - second.top,
  )) {
    if (top > from) {
      closed.push({left: sheetLeft, right: sheetRight, top: from, bottom: top});
    }
    from = Math.max(from, bottom);
  }
  if (from < pageHeight) {
    closed.push({
      left: sheetLeft,
      right: sheetRight,
      top: from,
      bottom: pageHeight,
    });
  }
  return closed;
};

/** A stretch of the window a canvas covers, from its left edge to its right, in CSS pixels */
export interface Pane {
  left: number;
  right: number;
}

type PaneLayout = Pick<
  ZoneLayout,
  'isDesktop' | 'viewportWidth' | 'sheetLeft' | 'sheetRight'
>;

/**
 * The stretches of the window the fireworks' canvases cover, in the order of
 * `CANVAS_LAYERS`; every zone fireworks go off in lies inside one. Desktop:
 * the two margins beside the sheet, behind it, and the sheet, on top of it.
 * Phone: the whole width, behind the content.
 */
export const canvasPanes = ({
  isDesktop,
  viewportWidth,
  sheetLeft,
  sheetRight,
}: PaneLayout): Pane[] => {
  const left = Math.round(sheetLeft);
  const right = Math.round(sheetRight);
  return isDesktop
    ? [
        {left: 0, right: left},
        {left: right, right: viewportWidth},
        {left, right},
      ]
    : [{left: 0, right: viewportWidth}];
};

/** A stretch of the page from top to bottom */
export type Band = Pick<Area, 'top' | 'bottom'>;

/**
 * The stretch of the page the canvas over the sheet covers, in whole pixels:
 * from the top of the first section open to fireworks that is in the window
 * to the bottom of the last; none when none is.
 */
export const overSheetBand = (
  openAreas: Area[],
  scrollY: number,
  viewportHeight: number,
): Band | null => {
  const inWindow = openAreas.filter(
    ({top, bottom}) => bottom > scrollY && top < scrollY + viewportHeight,
  );
  if (inWindow.length === 0) return null;
  return {
    top: Math.floor(Math.min(...inWindow.map(({top}) => top))),
    bottom: Math.ceil(Math.max(...inWindow.map(({bottom}) => bottom))),
  };
};

/** The area around an element's box a firework must keep clear of. */
export const avoidArea = ({left, top, right, bottom}: Area): Area => ({
  left: left - CLEARANCE.avoidPadding,
  top: top - CLEARANCE.avoidPadding,
  right: right + CLEARANCE.avoidPadding,
  bottom: bottom + CLEARANCE.avoidPadding,
});

const overlapsAny = (footprint: Area, areas: Area[]) => {
  const {left: fromX, top: fromY, right: toX, bottom: toY} = footprint;
  return areas.some(
    ({left, top, right, bottom}) =>
      toX > left && fromX < right && toY > top && fromY < bottom,
  );
};

/**
 * Everything a firework at `spot` may draw on: its burst and sparks, and the
 * trail it rises along from below.
 */
const footprintOf = ({x, y}: Point, reach: number): Area => ({
  left: x - reach - RISE_DRIFT,
  top: y - reach,
  right: x + reach + RISE_DRIFT,
  bottom: y + Math.max(reach, RISE_DISTANCE.max),
});

/** Every pixel a firework may colour, its lines' width included, in page coordinates. */
export const drawnArea = (firework: Firework): Area => {
  const {left, top, right, bottom} = footprintOf(
    firework,
    fireworkReach(firework.size),
  );
  return {
    left: left - DRAW_PADDING,
    top: top - DRAW_PADDING,
    right: right + DRAW_PADDING,
    bottom: bottom + DRAW_PADDING,
  };
};

/**
 * A page area on a canvas whose top left corner is at `origin` on the page,
 * in the canvas's pixels, rounded out to whole pixels.
 */
export const canvasArea = (
  {left, top, right, bottom}: Area,
  {x, y}: Point,
  pixelRatio: number,
): Area => ({
  left: Math.floor((left - x) * pixelRatio),
  top: Math.floor((top - y) * pixelRatio),
  right: Math.ceil((right - x) * pixelRatio),
  bottom: Math.ceil((bottom - y) * pixelRatio),
});

/** The smallest area holding both; `first` may be none yet. */
export const joinAreas = (first: Area | null, second: Area): Area => {
  if (!first) return second;
  const {left, top, right, bottom} = first;
  const {
    left: secondLeft,
    top: secondTop,
    right: secondRight,
    bottom: secondBottom,
  } = second;
  return {
    left: Math.min(left, secondLeft),
    top: Math.min(top, secondTop),
    right: Math.max(right, secondRight),
    bottom: Math.max(bottom, secondBottom),
  };
};

interface SpotSearch {
  zones: Area[];
  /** Areas the firework, sparks included, must stay out of */
  avoid: Area[];
  /** The fireworks already on the page */
  others: Point[];
  size: number;
  random: Random;
}

/**
 * A random spot inside a zone where the whole firework fits, clear of every
 * area to avoid (its rising trail included) and far enough from every other firework that no two burst on
 * top of each other; null when none was found.
 */
export const findSpot = ({
  zones,
  avoid,
  others,
  size,
  random,
}: SpotSearch): Point | null => {
  const reach = fireworkReach(size);
  // A zone too small for a whole burst would put it partly outside
  const roomy = zones.filter(
    ({left, top, right, bottom}) =>
      right - left > reach * 2 && bottom - top > reach * 2,
  );
  if (roomy.length === 0) return null;
  for (let tries = 0; tries < PLACEMENT_TRIES; tries++) {
    const {left, top, right, bottom} =
      roomy[Math.floor(random() * roomy.length)];
    const spot = {
      x: between(random, left + reach, right - reach),
      y: between(random, top + reach, bottom - reach),
    };
    if (overlapsAny(footprintOf(spot, reach), avoid)) continue;
    const {x: spotX, y: spotY} = spot;
    const farEnough = others.every(
      ({x: otherX, y: otherY}) =>
        Math.hypot(otherX - spotX, otherY - spotY) > reach * SPACING,
    );
    if (farEnough) return spot;
  }
  return null;
};

/** The width the fireworks are tuned for, from whether the window is desktop-wide */
export const widthOf = (isDesktop: boolean) =>
  isDesktop ? Width.Desktop : Width.Phone;

/** The most fireworks on screen at once at this width */
export const mostOnScreen = (isDesktop: boolean) =>
  MAX_ON_SCREEN[widthOf(isDesktop)];

interface LaunchState {
  /** How many fireworks are on screen now */
  onScreen: number;
  /** The most on screen at once */
  most: number;
  now: number;
  /** When the last one was planned to go off */
  lastLaunch: number;
  random: Random;
}

interface LaunchPlan {
  /** How many fireworks to add now */
  count: number;
  /** The delay between them */
  stagger: number;
  lastLaunch: number;
}

/**
 * When the next fireworks go off: a volley when the screen is nearly empty,
 * otherwise one about every `LAUNCH_EVERY_MS` until the most are on screen.
 */
export const planLaunches = ({
  onScreen,
  most,
  now,
  lastLaunch,
  random,
}: LaunchState): LaunchPlan => {
  if (onScreen < Math.ceil(most * VOLLEY_BELOW)) {
    return {
      count: Math.ceil(most * VOLLEY_FILL) - onScreen,
      stagger: VOLLEY_STAGGER_MS,
      lastLaunch: now,
    };
  }
  if (now - lastLaunch > LAUNCH_EVERY_MS && onScreen < most) {
    const jitter = LAUNCH_EVERY_MS * LAUNCH_JITTER;
    return {
      count: 1,
      stagger: 0,
      lastLaunch: now + between(random, -jitter, jitter),
    };
  }
  return {count: 0, stagger: 0, lastLaunch};
};

/** Whether a firework is on screen */
export const isOnScreen = (
  {y}: Point,
  scrollY: number,
  viewportHeight: number,
) => y > scrollY && y < scrollY + viewportHeight;

/**
 * How many still fireworks cover the whole page under reduced motion: about
 * as many per window as the most on screen at once.
 */
export const stillFireworkCount = (
  most: number,
  pageHeight: number,
  viewportHeight: number,
) => Math.round((most * pageHeight) / Math.max(1, viewportHeight));

interface FramePlan {
  /** Whether this frame is drawn */
  due: boolean;
  /** The beat the next frame is timed from */
  lastFrame: number;
}

/**
 * Whether the frame at `now` is drawn, so that the fireworks draw at most
 * `MAX_FRAMES_PER_SECOND` frames a second on a faster screen. Drawn frames
 * keep to a steady beat, so a screen a little faster still draws nearly every
 * frame; after a pause the beat starts again from `now`, with no catching up.
 */
export const planFrame = (now: number, lastFrame: number): FramePlan => {
  const sinceLast = now - lastFrame;
  if (sinceLast < FRAME_MS - FRAME_SLACK_MS) return {due: false, lastFrame};
  return {
    due: true,
    lastFrame: sinceLast < FRAME_MS * 2 ? lastFrame + FRAME_MS : now,
  };
};
