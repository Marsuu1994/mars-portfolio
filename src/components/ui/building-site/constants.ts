/**
 * The building site's words, layouts and tuning, from the decided design.
 * Lengths are in the units of the layout they belong to, and times in seconds.
 */
import type {Point} from './siteMaths';

/** What the building site says, in its drawing */
export const SITE_WORDS = {
  billboard: 'COMING SOON',
  underBillboard: 'UNDER CONSTRUCTION',
  /** In the ground: the narrow layout sets it on two lines */
  ground: ['WORK IN', 'PROGRESS'],
};
/** The building site's name, for what can't show its drawing */
export const SITE_LABEL = 'Work in progress, under construction, coming soon';

/** The two layouts the building site is drawn in */
export enum SiteLayoutKind {
  Wide = 'wide',
  Narrow = 'narrow',
}

/**
 * An element at least this wide, in CSS pixels, shows the wide layout: the
 * same width as `@lg:` (32rem), which sets the element's shape
 * (BuildingSite.tsx).
 */
export const WIDE_FROM = 512;

interface Board {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SiteLayout {
  /** The size it is drawn at; it scales with its element's width from there */
  width: number;
  height: number;
  /** Where the ground's surface is */
  groundY: number;
  /** How big a builder is */
  scale: number;
  /** The middle of the pile rig */
  rigX: number;
  /** The first builder on the rope, how many there are, and the step between them */
  crewX: number;
  crewSize: number;
  crewGap: number;
  /** How far the crew walks back as it pulls the hammer up */
  crewWalk: number;
  foremanX: number;
  mixerX: number;
  heapX: number;
  /** The pit's left and right edges */
  pit: readonly [left: number, right: number];
  billboard: Board & {fontSize: number; letterSpacing: number};
  /** The smaller board under the billboard, with the striped bar under it */
  underBoard: {
    height: number;
    fontSize: number;
    letterSpacing: number;
    baseline: number;
    barAt: number;
    lampAt: number;
  };
  /** The words in the ground: their lines, each at its spot, and the room the soil leaves for them */
  groundWords: {
    lines: readonly {words: string; at: Point}[];
    fontSize: number;
    letterSpacing: number;
    clearTo: number;
  };
  /** The barrow's speed when loaded and when empty, and each barrow's head start */
  barrow: {loaded: number; empty: number; headStarts: readonly number[]};
  /** The wide layout's crane, far behind, and its second digger */
  hasCrane: boolean;
  hasSecondDigger: boolean;
}

const [GROUND_FIRST, GROUND_SECOND] = SITE_WORDS.ground;

export const SITE_LAYOUT: Record<SiteLayoutKind, SiteLayout> = {
  [SiteLayoutKind.Wide]: {
    width: 680,
    height: 352,
    groundY: 234,
    scale: 1.18,
    rigX: 318,
    crewX: 372,
    crewSize: 4,
    crewGap: 27,
    crewWalk: 34,
    foremanX: 236,
    mixerX: 40,
    heapX: 552,
    pit: [574, 668],
    billboard: {
      x: 22,
      y: 22,
      width: 208,
      height: 62,
      fontSize: 27,
      letterSpacing: 1,
    },
    underBoard: {
      height: 22,
      fontSize: 12.5,
      letterSpacing: 1,
      baseline: 15.5,
      barAt: 25,
      lampAt: 28.5,
    },
    groundWords: {
      lines: [{words: `${GROUND_FIRST} ${GROUND_SECOND}`, at: [24, 312]}],
      fontSize: 14,
      letterSpacing: 3.4,
      clearTo: 250,
    },
    barrow: {loaded: 74, empty: 96, headStarts: [0, 6.1]},
    hasCrane: true,
    hasSecondDigger: true,
  },
  [SiteLayoutKind.Narrow]: {
    width: 358,
    height: 336,
    groundY: 218,
    scale: 1.02,
    rigX: 138,
    crewX: 184,
    crewSize: 3,
    crewGap: 21,
    crewWalk: 24,
    foremanX: 66,
    mixerX: 22,
    heapX: 284,
    pit: [298, 352],
    billboard: {
      x: 182,
      y: 14,
      width: 164,
      height: 46,
      fontSize: 20,
      letterSpacing: 0.5,
    },
    underBoard: {
      height: 18,
      fontSize: 10,
      letterSpacing: 0.6,
      baseline: 12.5,
      barAt: 21,
      lampAt: 24.5,
    },
    groundWords: {
      lines: [
        {words: GROUND_FIRST, at: [14, 288]},
        {words: GROUND_SECOND, at: [14, 304]},
      ],
      fontSize: 12,
      letterSpacing: 2,
      clearTo: 128,
    },
    barrow: {loaded: 58, empty: 72, headStarts: [0]},
    hasCrane: false,
    hasSecondDigger: false,
  },
};

/** The moment that stands still under reduced motion: the hammer up, the crew pulling */
export const STILL_AT = 1.36;
/** The most the clock moves on in one frame, so a slow frame never makes a jump */
export const MAX_FRAME_STEP = 0.05;
/** The canvases are drawn at the screen's pixel ratio, at most this */
export const MAX_PIXEL_RATIO = 2;
