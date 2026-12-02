/**
 * The pencil fireworks' tuning, from the decided mockup. Times are in
 * milliseconds and lengths in CSS pixels.
 */

/** The two widths the fireworks are tuned for */
export enum Width {
  Desktop = 'desktop',
  Phone = 'phone',
}

/** The most fireworks on screen at once (spec FW-3) */
export const MAX_ON_SCREEN: Record<Width, number> = {
  [Width.Desktop]: 22,
  [Width.Phone]: 12,
};
/** A firework's radius before its sparks */
export const FIREWORK_SIZE: Record<Width, number> = {
  [Width.Desktop]: 9,
  [Width.Phone]: 8,
};
/** How strongly fireworks show */
export const FIREWORK_OPACITY: Record<Width, number> = {
  [Width.Desktop]: 0.65,
  [Width.Phone]: 0.45,
};

/** A firework's life: it rises, bursts, holds, then fades (about 1.3 s). */
export const RISE_MS = {min: 360, max: 520};
export const BURST_MS = 260;
export const HOLD_MS = 200;
export const FADE_MS = 380;
/** How far a firework climbs before it bursts, and how far it drifts sideways */
export const RISE_DISTANCE = {min: 26, max: 54};
export const RISE_DRIFT = 7;

/** About how often a new firework goes off, give or take this share of it */
export const LAUNCH_EVERY_MS = 260;
export const LAUNCH_JITTER = 0.3;
/**
 * When fewer than this share of the most are on screen (a fresh screen has
 * scrolled into view), a volley goes off at once, filling it to `VOLLEY_FILL`,
 * one firework every `VOLLEY_STAGGER_MS`.
 */
export const VOLLEY_BELOW = 0.4;
export const VOLLEY_FILL = 0.7;
export const VOLLEY_STAGGER_MS = 70;

/** How far a firework reaches, sparks included, as a multiple of its size */
export const REACH = 2.1;
/** Two fireworks stay this many reaches apart, so they never burst on top of each other */
export const SPACING = 1.6;
/** How many random spots a new firework tries before it gives up */
export const PLACEMENT_TRIES = 16;

/** Where fireworks may go off (spec FW-7) */
export const CLEARANCE = {
  /** Below the header: its 56px and a gap */
  top: 56 + 28,
  bottom: 24,
  /** Desktop: the gap to the sheet, the window's edge, and the rail */
  sheetGap: 28,
  windowEdge: 16,
  rail: 64,
  /** Desktop: how far fireworks on the sheet keep from its edges */
  sheetInset: 16,
  /** A zone narrower or shorter than this holds no fireworks */
  minZoneSize: 30,
  /** Phone: the screen's edges, and a little give at the top and bottom */
  phoneEdge: 10,
  phoneTopGive: 12,
  phoneBottomGive: 10,
  /** Phone: the room kept around each element marked to avoid */
  avoidPadding: 12,
};

/** How far off screen a firework is still drawn */
export const DRAW_MARGIN = 80;
/** How far a firework's pencil lines reach past where it goes off and bursts: their width, and the rise's head */
export const DRAW_PADDING = 3;
/** The canvases are drawn at the screen's pixel ratio, at most this */
export const MAX_PIXEL_RATIO = 2;

/**
 * Where a canvas sits: fixed to the window behind the page's content, or on
 * the page on top of it, over the sections open to fireworks in the window.
 */
export enum CanvasLayer {
  Behind = 'behind',
  Over = 'over',
}
/**
 * The canvases the fireworks draw on, in order: on desktop one per margin
 * beside the sheet, behind it, and one on the sheet, on top of it, for the
 * sections open to fireworks; a phone uses the first alone.
 */
export const CANVAS_LAYERS: readonly CanvasLayer[] = [
  CanvasLayer.Behind,
  CanvasLayer.Behind,
  CanvasLayer.Over,
];
/**
 * Each layer's place: fixed to the window behind the sheet (`z-1`), or on the
 * page above the sheet and below the header (`z-20`), as tall as the engine
 * makes it.
 */
export const CANVAS_LAYER_CLASSES: Record<CanvasLayer, string> = {
  [CanvasLayer.Behind]: 'fixed z-0 h-full',
  [CanvasLayer.Over]: 'absolute z-2 h-0',
};
/**
 * Whether a layer's canvas fits itself to the sections open to fireworks in
 * the window as the page scrolls, as the one over the sheet does, rather
 * than filling the window, as the ones behind do.
 */
export const FITS_OPEN_SECTIONS: Record<CanvasLayer, boolean> = {
  [CanvasLayer.Behind]: false,
  [CanvasLayer.Over]: true,
};

/** The fireworks draw at most this many frames a second, however fast the screen refreshes. */
export const MAX_FRAMES_PER_SECOND = 60;
export const FRAME_MS = 1000 / MAX_FRAMES_PER_SECOND;
/** A frame this much early still counts as on time, so a 60 Hz screen never drops one */
export const FRAME_SLACK_MS = 2;

/** Marks an element fireworks never go off on, on a phone, unless it is in a section open to them (spec FW-7). */
export const FIREWORKS_AVOID_PROPS = {'data-fireworks-avoid': ''};
/** Marks the sheet, whose margins hold the fireworks on desktop. */
export const FIREWORKS_SHEET_PROPS = {'data-fireworks-sheet': ''};
/**
 * Marks a section open to fireworks: on desktop they go off on the sheet
 * there, on top of its words, and on a phone over its words too.
 */
export const FIREWORKS_OPEN_PROPS = {'data-fireworks-open': ''};
export const FIREWORKS_AVOID_SELECTOR = '[data-fireworks-avoid]';
export const FIREWORKS_SHEET_SELECTOR = '[data-fireworks-sheet]';
export const FIREWORKS_OPEN_SELECTOR = '[data-fireworks-open]';

/** Each firework's colour: any hue, lighter in ink (spec FW-4) */
export const COLOUR = {
  saturation: 55,
  lightness: 47,
  /** Yellows to cyans are drawn darker, so they show on paper */
  darkerHues: {from: 40, to: 190},
  darkerLightness: 38,
  /** In ink, each colour gains this much saturation, up to the most, and lightness */
  inkSaturation: 10,
  inkMaxSaturation: 80,
  inkLightness: 22,
};

/**
 * A firework's drawing, in units of its size: 8 to 10 rays from an inner
 * radius out to about the size, a tiny ring past every other ray, and 5 to 7
 * sparks that fly further out. Each stroke wobbles a little, like pencil.
 */
export const SHAPE = {
  minRays: 8,
  extraRays: 3,
  rayStart: 0.26,
  rayEnd: {min: 0.82, max: 1},
  ringAt: 1.16,
  ringRadius: 0.05,
  ringSegments: 5,
  /** Where the first ray and the first spark point: a random angle up to this, in radians */
  maxAngleOffset: 6,
  minSparks: 5,
  extraSparks: 3,
  sparkJitter: 0.2,
  sparkReach: {min: 1.5, max: 2.1},
  /** How far apart the wobbly points along a stroke are */
  wobbleStep: 0.12,
  /** A stroke's wobble: a share of the size, at least `minWobble` pixels */
  wobble: 0.045,
  minWobble: 0.4,
  /** Each point wobbles by this share of the stroke's wobble, on top of a drift along it */
  pointWobble: 0.6,
  /** The fainter second pass wobbles more */
  echoWobble: 1.3,
  /** How far a firework may turn, either way, in radians */
  maxRotation: 0.5,
};

/** How a firework is drawn in pencil (drawFirework.ts) */
export const DRAWING = {
  /** Line widths: the rise, the burst's firm pass, its fainter echo, and a spark */
  line: {rise: 0.8, firm: 0.9, echo: 0.55, spark: 0.8},
  /** How strongly each part shows */
  alpha: {firm: 0.9, echo: 0.4, rise: 0.8, spark: 0.75},
  /** The spark at the head of the rise, and how far behind it its trail starts */
  riseHeadRadius: 1,
  riseTrail: 0.35,
  /** The burst opens from this share of its size */
  burstStartScale: 0.35,
  /** A spark: its length in pixels, where it starts as a multiple of the size, and how much it fades as it flies */
  spark: {length: 1.8, from: 1.1, fadeTo: 0.5},
};
