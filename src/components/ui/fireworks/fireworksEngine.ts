import {
  DRAW_MARGIN,
  FIREWORK_OPACITY,
  FIREWORK_SIZE,
  FRAME_MS,
} from './constants';
import {planFrame} from '../frameRate';
import {drawFirework} from './drawFirework';
import {
  type Firework,
  createFirework,
  findSpot,
  fireworkColour,
  isOnScreen,
  launchZones,
  mostOnScreen,
  planLaunches,
  stillFireworkCount,
  widthOf,
} from './fireworkGeometry';
import type {FireworksLayout, FireworksViewport} from './fireworksMessages';

interface Surface {
  canvas: OffscreenCanvas;
  context: OffscreenCanvasRenderingContext2D;
}

interface EngineStart {
  canvases: OffscreenCanvas[];
  /** Reduced motion: still fireworks cover the whole page */
  still: boolean;
  isInk: boolean;
  viewport: FireworksViewport;
  layout: FireworksLayout;
  /** Asks the page for its layout, which comes back through `layout()` */
  requestLayout: () => void;
}

/**
 * The frame loop's clock: the screen's frames where the worker has them,
 * else a timer at the most frames a second.
 */
const requestFrame = (callback: (timestamp: number) => void) =>
  typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame(callback)
    : self.setTimeout(() => callback(performance.now()), FRAME_MS);

const cancelFrame = (frame: number) => {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
  else self.clearTimeout(frame);
};

/**
 * Runs the pencil fireworks on `canvases`, in the worker that draws them.
 * Each canvas is the window's height and covers a pane of its width: on
 * desktop the margins beside the sheet, on a phone the whole width. The page
 * tells the engine what it can't read itself through the methods it returns.
 *
 * With motion allowed, fireworks go off one after another in a frame loop of
 * at most 60 frames a second, which stops when the window loses focus: the
 * fireworks stand where they are, and carry on from there once it is focused
 * again (spec MO-10). Under reduced motion, still ones cover the whole page.
 * Fireworks that aren't moving are drawn again only when the page scrolls or
 * the theme changes.
 */
export const startFireworksEngine = ({
  canvases,
  still,
  isInk: startsInk,
  viewport: firstViewport,
  layout: firstLayout,
  requestLayout,
}: EngineStart) => {
  const surfaces = canvases.flatMap((canvas): Surface[] => {
    const context = canvas.getContext('2d');
    return context ? [{canvas, context}] : [];
  });

  const random = Math.random;
  let viewport = firstViewport;
  let scrollY = firstLayout.scrollY;
  let isInk = startsInk;
  let colours = new WeakMap<Firework, string>();
  let live: Firework[] = [];
  /** When fireworks waiting for the page's layout go off, on the fireworks' clock */
  let waiting: number[] = [];
  let lastLaunch = 0;
  let frame = 0;
  /** Whether the frame loop runs: motion allowed, and the window hasn't lost focus */
  let playing = false;
  /**
   * The fireworks' clock reads a frame's time less `clockOffset`. It stops
   * while they stand still: the first frame after they start again is timed
   * one frame after the last one drawn, so they carry on from that picture.
   */
  let clockOffset = 0;
  let starting = false;
  /** The beat frames are drawn on, and the time of the last one drawn, on the fireworks' clock */
  let lastFrame = Number.NEGATIVE_INFINITY;
  let drawnAt = 0;

  const widthKey = () => widthOf(viewport.isDesktop);

  const launch = (
    born: number,
    wholePage: boolean,
    layout: FireworksLayout,
  ) => {
    const {width, height, isDesktop, sheetLeft, sheetRight} = viewport;
    const {scrollY: layoutScrollY, pageHeight, avoid} = layout;
    const zones = launchZones({
      isDesktop,
      viewportWidth: width,
      viewportHeight: height,
      scrollY: layoutScrollY,
      pageHeight,
      sheetLeft,
      sheetRight,
      wholePage,
    });
    const size = FIREWORK_SIZE[widthKey()];
    const spot = findSpot({zones, avoid, others: live, size, random});
    if (spot) live.push(createFirework(spot, size, born, random));
  };

  const colourOf = (firework: Firework) => {
    const known = colours.get(firework);
    if (known) return known;
    const colour = fireworkColour(firework.hue, isInk);
    colours.set(firework, colour);
    return colour;
  };

  /** Draw each canvas's fireworks as they are at `now`, on the fireworks' clock. */
  const render = (now: number) => {
    const {height, pixelRatio, panes} = viewport;
    const opacity = FIREWORK_OPACITY[widthKey()];
    surfaces.forEach(({canvas, context}, index) => {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      const pane = panes[index];
      if (!pane) return;
      const {left, right} = pane;
      context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        -left * pixelRatio,
        -scrollY * pixelRatio,
      );
      context.lineCap = 'round';
      context.lineJoin = 'round';
      for (const firework of live) {
        const {x, y, born} = firework;
        const offScreen =
          y + DRAW_MARGIN < scrollY || y - DRAW_MARGIN > scrollY + height;
        if (offScreen || x < left || x >= right) continue;
        const colour = colourOf(firework);
        context.strokeStyle = colour;
        context.fillStyle = colour;
        drawFirework(context, firework, now - born, opacity, still);
      }
      context.globalAlpha = 1;
    });
    drawnAt = now;
  };

  const tick = (timestamp: number) => {
    frame = requestFrame(tick);
    if (starting) {
      clockOffset = timestamp - drawnAt - FRAME_MS;
      starting = false;
    }
    const now = timestamp - clockOffset;
    const {due, lastFrame: beat} = planFrame(now, lastFrame, FRAME_MS);
    lastFrame = beat;
    if (!due) return;
    live = live.filter(({born, life}) => now - born < life);
    // Fireworks waiting for the page's layout count as on screen, so none are planned twice
    const onScreen =
      live.filter(firework => isOnScreen(firework, scrollY, viewport.height))
        .length + waiting.length;
    const {
      count,
      stagger,
      lastLaunch: nextLaunch,
    } = planLaunches({
      onScreen,
      most: mostOnScreen(viewport.isDesktop),
      now,
      lastLaunch,
      random,
    });
    lastLaunch = nextLaunch;
    if (count > 0) {
      if (waiting.length === 0) requestLayout();
      for (let i = 0; i < count; i++) waiting.push(now + i * stagger);
    }
    render(now);
  };

  /** Start the frame loop: the fireworks carry on from where they stood. */
  const play = () => {
    if (still || playing) return;
    playing = true;
    starting = true;
    frame = requestFrame(tick);
  };

  /** Stop the frame loop: the fireworks stand where they are (spec MO-10). */
  const stand = () => {
    if (!playing) return;
    playing = false;
    cancelFrame(frame);
  };

  /** Draw standing fireworks again, so they scroll with the page and change colour with the theme. */
  const redraw = () => {
    if (!playing) render(drawnAt);
  };

  const coverPageWithStillFireworks = (layout: FireworksLayout) => {
    const count = stillFireworkCount(
      mostOnScreen(viewport.isDesktop),
      layout.pageHeight,
      viewport.height,
    );
    const now = performance.now();
    for (
      let attempt = 0;
      attempt < count * 3 && live.length < count;
      attempt++
    ) {
      launch(now, true, layout);
    }
    render(now);
  };

  const resize = (nextViewport: FireworksViewport, layout: FireworksLayout) => {
    viewport = nextViewport;
    scrollY = layout.scrollY;
    const {height, pixelRatio, panes} = viewport;
    surfaces.forEach(({canvas}, index) => {
      const {left, right} = panes[index] ?? {left: 0, right: 0};
      canvas.width = Math.round(Math.max(0, right - left) * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
    });
    live = [];
    if (still) coverPageWithStillFireworks(layout);
  };

  resize(firstViewport, firstLayout);
  /*
   * Fireworks start at once, without asking whether the window is focused: in
   * a frame, such as a preview's, the page reads as unfocused until clicked.
   */
  play();

  return {
    resize,
    scroll: (nextScrollY: number) => {
      scrollY = nextScrollY;
      redraw();
    },
    /** The page's layout came back: the fireworks waiting for it go off. */
    layout: (layout: FireworksLayout) => {
      scrollY = layout.scrollY;
      const born = waiting;
      waiting = [];
      for (const time of born) launch(time, false, layout);
    },
    /* Fireworks already on screen change colour at once (spec MO-5). */
    theme: (nextIsInk: boolean) => {
      isInk = nextIsInk;
      colours = new WeakMap();
      redraw();
    },
    play,
    stand,
    /** What each canvas shows now; null for one with no pixels */
    frames: () =>
      Promise.all(
        surfaces.map(({canvas}) =>
          canvas.width > 0 && canvas.height > 0
            ? createImageBitmap(canvas)
            : null,
        ),
      ),
  };
};
