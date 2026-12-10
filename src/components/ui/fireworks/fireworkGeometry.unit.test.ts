// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {CANVAS_COUNT, FIREWORK_SIZE, Width} from './constants';
import {
  type Area,
  type Point,
  type Random,
  canvasPanes,
  createFirework,
  findSpot,
  fireworkColour,
  launchZones,
  mostOnScreen,
  planFrame,
  planLaunches,
  randomHue,
} from './fireworkGeometry';

/** A seeded random (mulberry32), so each run places the same fireworks. */
const seededRandom = (seed: number): Random => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};

/** The desktop window: 1280 wide, the sheet 640 wide in the middle */
const DESKTOP = {
  isDesktop: true,
  viewportWidth: 1280,
  viewportHeight: 800,
  scrollY: 0,
  pageHeight: 4000,
  sheetLeft: 320,
  sheetRight: 960,
  wholePage: false,
};
const PHONE = {
  ...DESKTOP,
  isDesktop: false,
  viewportWidth: 390,
  viewportHeight: 844,
  sheetLeft: 0,
  sheetRight: 390,
};

/**
 * Every point of a firework's drawing, sparks at their furthest included,
 * and the trail it rises along from below.
 */
const drawnPoints = (spot: Point, size: number, random: Random) => {
  const {strokes, echoes, sparks, riseDistance, riseDrift} = createFirework(
    spot,
    size,
    0,
    random,
  );
  const {x, y} = spot;
  const lines = [...strokes, ...echoes].flatMap(({points}) => points);
  const sparkEnds = sparks.map(({angle, reach}) => ({
    x: x + Math.cos(angle) * size * reach,
    y: y + Math.sin(angle) * size * reach,
  }));
  const riseTrail = Array.from({length: 11}, (_, step) => ({
    x: x + (riseDrift * step) / 10,
    y: y + (riseDistance * step) / 10,
  }));
  return [...lines, ...sparkEnds, ...riseTrail];
};

const inside = ({x, y}: Point, {left, top, right, bottom}: Area) =>
  x >= left && x <= right && y >= top && y <= bottom;

/** Place fireworks one after another, as the page does, until `count` or no room. */
const placeMany = (
  count: number,
  zones: Area[],
  avoid: Area[],
  size: number,
  random: Random,
) => {
  const spots: Point[] = [];
  for (
    let attempt = 0;
    attempt < count * 3 && spots.length < count;
    attempt++
  ) {
    const spot = findSpot({zones, avoid, others: spots, size, random});
    if (spot) spots.push(spot);
  }
  return spots;
};

/**
 * How many frames the fireworks draw in a second on a screen refreshing
 * `hertz` times a second, each frame up to `jitter` milliseconds early or late.
 */
const framesDrawnInASecond = (hertz: number, jitter: number) => {
  const random = seededRandom(hertz);
  let lastFrame = Number.NEGATIVE_INFINITY;
  let drawn = 0;
  for (let index = 0; index < hertz; index++) {
    const now = (index * 1000) / hertz + (random() * 2 - 1) * jitter;
    const {due, lastFrame: beat} = planFrame(now, lastFrame);
    lastFrame = beat;
    if (due) drawn++;
  }
  return drawn;
};

describe('fireworkGeometry', () => {
  it('home:FW-7-1 on desktop, fireworks go off only in the margins on either side of the sheet, below the header and clear of the rail', () => {
    const random = seededRandom(1);
    const zones = launchZones(DESKTOP);
    expect(zones).toHaveLength(2);
    const spots = placeMany(
      200,
      zones,
      [],
      FIREWORK_SIZE[Width.Desktop],
      random,
    );
    expect(spots.length).toBeGreaterThan(20);
    for (const spot of spots) {
      for (const {x, y} of drawnPoints(
        spot,
        FIREWORK_SIZE[Width.Desktop],
        random,
      )) {
        const inLeftMargin = x < DESKTOP.sheetLeft;
        // The rail's box starts 46px from the window's right edge
        const inRightMargin =
          x > DESKTOP.sheetRight && x < DESKTOP.viewportWidth - 46;
        expect(inLeftMargin || inRightMargin).toBe(true);
        expect(y).toBeGreaterThan(56);
      }
    }
  });

  it('home:FW-7-2 on a phone, fireworks go off anywhere on the screen but a part they keep off (the demo, a display box, anything that can be tapped) or the header, their rising trail included', () => {
    const random = seededRandom(2);
    const keptOff = {left: 16, top: 400, right: 300, bottom: 450};
    const zones = launchZones(PHONE);
    const avoid = [{left: 4, top: 388, right: 312, bottom: 462}];
    const spots = placeMany(
      60,
      zones,
      avoid,
      FIREWORK_SIZE[Width.Phone],
      random,
    );
    expect(spots.length).toBeGreaterThan(10);
    const drawnXs: number[] = [];
    for (const spot of spots) {
      for (const point of drawnPoints(
        spot,
        FIREWORK_SIZE[Width.Phone],
        random,
      )) {
        const {x, y} = point;
        expect(inside(point, keptOff)).toBe(false);
        expect(y).toBeGreaterThan(50);
        drawnXs.push(x);
      }
    }
    // Across the whole width: as near the right edge, where the rail once was, as the left
    const edgeStrip = 32;
    expect(Math.min(...drawnXs)).toBeGreaterThan(0);
    expect(Math.min(...drawnXs)).toBeLessThan(edgeStrip);
    expect(Math.max(...drawnXs)).toBeLessThan(PHONE.viewportWidth);
    expect(Math.max(...drawnXs)).toBeGreaterThan(
      PHONE.viewportWidth - edgeStrip,
    );
  });

  it('home:FW-3 home:FW-3-1 home:FW-3-2 no more than 22 fireworks are on screen at once on desktop, and 12 on a phone', () => {
    expect(mostOnScreen(true)).toBe(22);
    expect(mostOnScreen(false)).toBe(12);
    for (const most of [22, 12]) {
      const random = seededRandom(most);
      let onScreen = 0;
      let lastLaunch = 0;
      let highest = 0;
      for (let now = 0; now < 20_000; now += 16) {
        const {count, lastLaunch: nextLaunch} = planLaunches({
          onScreen,
          most,
          now,
          lastLaunch,
          random,
        });
        onScreen += count;
        lastLaunch = nextLaunch;
        highest = Math.max(highest, onScreen);
        // Now and then one burns out, or the page scrolls a screen away
        if (random() < 0.05) onScreen = Math.max(0, onScreen - 1);
        if (random() < 0.002) onScreen = 0;
      }
      expect(highest).toBe(most);
    }
  });

  it('home:FW-4 each firework has its own random colour, lighter in ink', () => {
    const random = seededRandom(4);
    const hues = Array.from({length: 40}, () => randomHue(random));
    expect(new Set(hues.map(({hue}) => hue)).size).toBeGreaterThan(30);
    const lightness = (colour: string) =>
      Number(colour.match(/(\d+)%\)$/)?.[1]);
    for (const hue of hues) {
      expect(lightness(fireworkColour(hue, true))).toBeGreaterThan(
        lightness(fireworkColour(hue, false)),
      );
    }
  });

  it('home:FW-6 two fireworks never burst on top of each other', () => {
    const random = seededRandom(6);
    const spots = placeMany(
      400,
      launchZones({...PHONE, wholePage: true}),
      [],
      FIREWORK_SIZE[Width.Phone],
      random,
    );
    const burstRadius = FIREWORK_SIZE[Width.Phone] * 1.25;
    spots.forEach(({x: spotX, y: spotY}, index) =>
      spots.slice(index + 1).forEach(({x: otherX, y: otherY}) => {
        expect(Math.hypot(spotX - otherX, spotY - otherY)).toBeGreaterThan(
          burstRadius * 2,
        );
      }),
    );
  });

  it('home:MO-9 each firework lasts about 1.3 seconds, from going off to gone', () => {
    const random = seededRandom(7);
    for (let index = 0; index < 50; index++) {
      const {life} = createFirework({x: 0, y: 0}, 9, 0, random);
      expect(life).toBeGreaterThanOrEqual(1200);
      expect(life).toBeLessThanOrEqual(1400);
    }
  });

  it('home:FW-7 home:FW-7-1 home:FW-7-2 on desktop the canvases cover only the margins beside the sheet, and every firework there is drawn whole on one; on a phone one canvas covers the window', () => {
    const panes = canvasPanes(DESKTOP);
    expect(panes).toEqual([
      {left: 0, right: DESKTOP.sheetLeft},
      {left: DESKTOP.sheetRight, right: DESKTOP.viewportWidth},
    ]);
    const size = FIREWORK_SIZE[Width.Desktop];
    const random = seededRandom(11);
    const spots = placeMany(200, launchZones(DESKTOP), [], size, random);
    expect(spots.length).toBeGreaterThan(20);
    for (const spot of spots) {
      const pane = panes.find(
        ({left, right}) => spot.x >= left && spot.x < right,
      );
      expect(pane).toBeDefined();
      for (const {x} of drawnPoints(spot, size, random)) {
        expect(x).toBeGreaterThanOrEqual(pane!.left);
        expect(x).toBeLessThanOrEqual(pane!.right);
      }
    }
    expect(canvasPanes(PHONE)).toEqual([{left: 0, right: PHONE.viewportWidth}]);
    expect(panes.length).toBeLessThanOrEqual(CANVAS_COUNT);
  });

  it('draws at most 60 frames a second however fast the screen refreshes, and every frame of a 60 Hz screen', () => {
    expect(framesDrawnInASecond(60, 0.5)).toBe(60);
    expect(framesDrawnInASecond(120, 0.5)).toBe(60);
    for (const hertz of [75, 90, 144, 165]) {
      expect(framesDrawnInASecond(hertz, 0.5)).toBeGreaterThanOrEqual(59);
      expect(framesDrawnInASecond(hertz, 0.5)).toBeLessThanOrEqual(61);
    }
  });

  it('after a pause, draws the next frame at once and keeps to 60 a second from there, without catching up', () => {
    const {lastFrame} = planFrame(1000, 1000 - 1000 / 60);
    const {due, lastFrame: beat} = planFrame(5000, lastFrame);
    expect(due).toBe(true);
    // A 120 Hz screen's next frame comes too soon
    expect(planFrame(5000 + 1000 / 120, beat).due).toBe(false);
    expect(planFrame(5000 + 2000 / 120, beat).due).toBe(true);
  });
});
