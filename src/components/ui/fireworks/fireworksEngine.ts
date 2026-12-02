import {Theme, readTheme, subscribeToTheme} from '../theme/currentTheme';
import {
  DRAW_MARGIN,
  FIREWORK_OPACITY,
  FIREWORK_SIZE,
  FIREWORKS_AVOID_SELECTOR,
  FIREWORKS_OPEN_SELECTOR,
  FIREWORKS_SHEET_SELECTOR,
  FRAME_MS,
  MAX_PIXEL_RATIO,
} from './constants';
import {REDUCED_MOTION_QUERY} from '../motion';
import {DESKTOP_QUERY} from '../screens';
import {drawFirework} from './drawFirework';
import {
  type Area,
  type Firework,
  type Pane,
  avoidArea,
  canvasArea,
  canvasPanes,
  closedSheetAreas,
  createFirework,
  drawnArea,
  findSpot,
  fireworkColour,
  isOnScreen,
  joinAreas,
  launchZones,
  mostOnScreen,
  planFrame,
  planLaunches,
  stillFireworkCount,
  widthOf,
} from './fireworkGeometry';

interface Surface {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  /** What the last frame drew on, in the canvas's pixels: the next frame clears only this */
  drawn: Area | null;
}

/** The boxes of every element matching `selector`, in page coordinates; `keep` picks which elements count */
const pageBoxes = (
  selector: string,
  scrollY: number,
  keep: (element: Element) => boolean = () => true,
): Area[] =>
  Array.from(document.querySelectorAll(selector))
    .filter(keep)
    .map(element => element.getBoundingClientRect())
    .filter(rect => rect.width > 0)
    .map(({left, top, right, bottom}) => ({
      left,
      top: top + scrollY,
      right,
      bottom: bottom + scrollY,
    }));

/**
 * Runs the pencil fireworks on `canvases`, laid out as `CANVAS_LAYERS`, until
 * the returned function stops them. Each canvas is the window's height and
 * covers a pane of its width: on desktop the margins beside the sheet and the
 * sheet itself, on a phone the whole width.
 *
 * With motion allowed, fireworks go off one after another in a frame loop of
 * at most 60 frames a second, which stops when the window loses focus: the
 * fireworks stand where they are, and carry on from there once it is focused
 * again (spec MO-10). Under reduced motion, still ones cover the whole page.
 * Fireworks that aren't moving are drawn again only when the page scrolls or
 * the theme changes.
 */
export const startFireworks = (canvases: HTMLCanvasElement[]) => {
  const surfaces = canvases.flatMap((canvas): Surface[] => {
    const context = canvas.getContext('2d');
    return context ? [{canvas, context, drawn: null}] : [];
  });
  if (surfaces.length === 0) return () => {};

  const random = Math.random;
  // At desktop width and up, the fireworks go off only in the sheet's margins
  const desktop = window.matchMedia(DESKTOP_QUERY);
  const still = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let sheetLeft = 0;
  let sheetRight = 0;
  let panes: Pane[] = [];
  let isInk = readTheme() === Theme.Ink;
  let colours = new WeakMap<Firework, string>();
  let live: Firework[] = [];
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

  const widthKey = () => widthOf(desktop.matches);

  const launch = (born: number, wholePage: boolean) => {
    const {scrollY} = window;
    const isDesktop = desktop.matches;
    const pageHeight = document.documentElement.scrollHeight;
    const openAreas = pageBoxes(FIREWORKS_OPEN_SELECTOR, scrollY);
    const zones = launchZones({
      isDesktop,
      viewportWidth: width,
      viewportHeight: height,
      scrollY,
      pageHeight,
      sheetLeft,
      sheetRight,
      openAreas,
      wholePage,
    });
    // Desktop: off the sheet but where it is open. Phone: off the words marked to avoid, but in an open section
    const avoid = isDesktop
      ? closedSheetAreas({sheetLeft, sheetRight, pageHeight, openAreas})
      : pageBoxes(
          FIREWORKS_AVOID_SELECTOR,
          scrollY,
          element => !element.closest(FIREWORKS_OPEN_SELECTOR),
        ).map(avoidArea);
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

  /**
   * Draw each canvas's fireworks as they are at `now`, on the fireworks'
   * clock. Each canvas clears only what its last frame drew on, so one with
   * nothing to draw, such as the sheet's away from its open sections, costs
   * nothing.
   */
  const render = (now: number) => {
    const {scrollY} = window;
    const opacity = FIREWORK_OPACITY[widthKey()];
    surfaces.forEach((surface, index) => {
      const {context, drawn} = surface;
      context.setTransform(1, 0, 0, 1, 0, 0);
      if (drawn) {
        const {left: drawnLeft, top: drawnTop, right, bottom} = drawn;
        context.clearRect(
          drawnLeft,
          drawnTop,
          right - drawnLeft,
          bottom - drawnTop,
        );
      }
      surface.drawn = null;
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
        surface.drawn = joinAreas(
          surface.drawn,
          canvasArea(drawnArea(firework), pane, scrollY, pixelRatio),
        );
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
    frame = window.requestAnimationFrame(tick);
    if (starting) {
      clockOffset = timestamp - drawnAt - FRAME_MS;
      starting = false;
    }
    const now = timestamp - clockOffset;
    const {due, lastFrame: beat} = planFrame(now, lastFrame);
    lastFrame = beat;
    if (!due) return;
    live = live.filter(({born, life}) => now - born < life);
    const onScreen = live.filter(firework =>
      isOnScreen(firework, window.scrollY, height),
    ).length;
    const {
      count,
      stagger,
      lastLaunch: nextLaunch,
    } = planLaunches({
      onScreen,
      most: mostOnScreen(desktop.matches),
      now,
      lastLaunch,
      random,
    });
    lastLaunch = nextLaunch;
    for (let i = 0; i < count; i++) launch(now + i * stagger, false);
    render(now);
  };

  /** Start the frame loop: the fireworks carry on from where they stood. */
  const play = () => {
    if (playing) return;
    playing = true;
    starting = true;
    frame = window.requestAnimationFrame(tick);
  };

  /** Stop the frame loop: the fireworks stand where they are (spec MO-10). */
  const stand = () => {
    if (!playing) return;
    playing = false;
    window.cancelAnimationFrame(frame);
  };

  /** Draw standing fireworks again, so they scroll with the page and change colour with the theme. */
  const redraw = () => {
    if (!playing) render(drawnAt);
  };

  const coverPageWithStillFireworks = () => {
    const count = stillFireworkCount(
      mostOnScreen(desktop.matches),
      document.documentElement.scrollHeight,
      height,
    );
    const now = performance.now();
    for (
      let attempt = 0;
      attempt < count * 3 && live.length < count;
      attempt++
    ) {
      launch(now, true);
    }
    render(now);
  };

  const resize = () => {
    const {devicePixelRatio, innerWidth, innerHeight} = window;
    pixelRatio = Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1);
    width = innerWidth;
    height = innerHeight;
    const {left = 0, right = width} =
      document
        .querySelector(FIREWORKS_SHEET_SELECTOR)
        ?.getBoundingClientRect() ?? {};
    sheetLeft = left;
    sheetRight = right;
    panes = canvasPanes({
      isDesktop: desktop.matches,
      viewportWidth: width,
      sheetLeft,
      sheetRight,
    });
    surfaces.forEach((surface, index) => {
      const {canvas} = surface;
      const {left: paneLeft, right: paneRight} = panes[index] ?? {
        left: 0,
        right: 0,
      };
      const paneWidth = Math.max(0, paneRight - paneLeft);
      canvas.style.left = `${paneLeft}px`;
      canvas.style.width = `${paneWidth}px`;
      // Sizing a canvas clears it
      canvas.width = Math.round(paneWidth * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      surface.drawn = null;
    });
    live = [];
    if (still) coverPageWithStillFireworks();
  };

  /* Fireworks already on screen change colour at once (spec MO-5). */
  const unsubscribe = subscribeToTheme(() => {
    isInk = readTheme() === Theme.Ink;
    colours = new WeakMap();
    redraw();
  });

  window.addEventListener('resize', resize);
  window.addEventListener('scroll', redraw, {passive: true});
  resize();
  /*
   * Fireworks start at once, without asking whether the window is focused: in
   * a frame, such as a preview's, the page reads as unfocused until clicked.
   */
  if (!still) {
    window.addEventListener('focus', play);
    window.addEventListener('blur', stand);
    play();
  }

  return () => {
    unsubscribe();
    window.removeEventListener('resize', resize);
    window.removeEventListener('scroll', redraw);
    window.removeEventListener('focus', play);
    window.removeEventListener('blur', stand);
    window.cancelAnimationFrame(frame);
  };
};
