import {Theme, readTheme, subscribeToTheme} from '../theme/currentTheme';
import {
  DRAW_MARGIN,
  FIREWORK_OPACITY,
  FIREWORK_SIZE,
  FIREWORKS_AVOID_SELECTOR,
  FIREWORKS_SHEET_SELECTOR,
  MAX_PIXEL_RATIO,
} from './constants';
import {REDUCED_MOTION_QUERY} from '../motion';
import {DESKTOP_QUERY} from '../screens';
import {drawFirework} from './drawFirework';
import {
  type Firework,
  avoidArea,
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

/**
 * Runs the pencil fireworks on a window-sized canvas until the returned
 * function stops them. With motion allowed, they go off one after another in
 * a frame loop; under reduced motion, still ones cover the whole page, drawn
 * again only when the page scrolls or the theme changes.
 */
export const startFireworks = (
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) => {
  const random = Math.random;
  // At desktop width and up, the fireworks go off only in the sheet's margins
  const desktop = window.matchMedia(DESKTOP_QUERY);
  const still = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let isInk = readTheme() === Theme.Ink;
  let colours = new WeakMap<Firework, string>();
  let live: Firework[] = [];
  let lastLaunch = 0;
  let frame = 0;

  const widthKey = () => widthOf(desktop.matches);

  const launch = (born: number, wholePage: boolean) => {
    const {left: sheetLeft = 0, right: sheetRight = width} =
      document
        .querySelector(FIREWORKS_SHEET_SELECTOR)
        ?.getBoundingClientRect() ?? {};
    const {scrollY} = window;
    const zones = launchZones({
      isDesktop: desktop.matches,
      viewportWidth: width,
      viewportHeight: height,
      scrollY,
      pageHeight: document.documentElement.scrollHeight,
      sheetLeft,
      sheetRight,
      wholePage,
    });
    const avoid = desktop.matches
      ? []
      : Array.from(document.querySelectorAll(FIREWORKS_AVOID_SELECTOR))
          .map(element => element.getBoundingClientRect())
          .filter(rect => rect.width > 0)
          .map(rect => avoidArea(rect, scrollY));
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

  const render = (now: number) => {
    const {scrollY} = window;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.setTransform(
      pixelRatio,
      0,
      0,
      pixelRatio,
      0,
      -scrollY * pixelRatio,
    );
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const opacity = FIREWORK_OPACITY[widthKey()];
    for (const firework of live) {
      const {y, born} = firework;
      const offScreen =
        y + DRAW_MARGIN < scrollY || y - DRAW_MARGIN > scrollY + height;
      if (offScreen) continue;
      const colour = colourOf(firework);
      context.strokeStyle = colour;
      context.fillStyle = colour;
      drawFirework(context, firework, now - born, opacity, still);
    }
    context.globalAlpha = 1;
  };

  const tick = (now: number) => {
    live = live.filter(({born, life}) => now - born < life);
    const onScreen = live.filter(firework =>
      isOnScreen(firework, window.scrollY, height),
    ).length;
    const plan = planLaunches({
      onScreen,
      most: mostOnScreen(desktop.matches),
      now,
      lastLaunch,
      random,
    });
    const {count, stagger} = plan;
    lastLaunch = plan.lastLaunch;
    for (let i = 0; i < count; i++) launch(now + i * stagger, false);
    render(now);
    frame = window.requestAnimationFrame(tick);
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
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    live = [];
    if (still) coverPageWithStillFireworks();
  };

  const onScroll = () => render(performance.now());

  /* Fireworks already on screen change colour at once (spec MO-5). */
  const unsubscribe = subscribeToTheme(() => {
    isInk = readTheme() === Theme.Ink;
    colours = new WeakMap();
    if (still) render(performance.now());
  });

  window.addEventListener('resize', resize);
  resize();
  if (still) {
    window.addEventListener('scroll', onScroll, {passive: true});
  } else {
    frame = window.requestAnimationFrame(tick);
  }

  return () => {
    unsubscribe();
    window.removeEventListener('resize', resize);
    window.removeEventListener('scroll', onScroll);
    window.cancelAnimationFrame(frame);
  };
};
