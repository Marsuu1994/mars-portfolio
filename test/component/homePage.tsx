/**
 * Helpers for the home page's component tests: render the page, find its
 * parts the way a reader does, and measure what the reader sees in the
 * browser (colours, sizes, positions, scrolling, the fireworks' pixels).
 */
import {expect} from 'vitest';
import {page} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import HomePage from '@/app/page';
import {PageSkeleton} from '@/components/site/page-shell/PageSkeleton';
import {MOTION_DATA_ATTRIBUTE} from '@/components/site/drawings/constants';
import {
  BRAND_LABEL,
  HEADER_NAV_LABEL,
  RAIL_LABEL,
} from '@/components/site/page-shell/constants';
import {railDotLabel} from '@/components/site/page-shell/sectionNames';
import {readFireworksFrames} from '@/components/ui/fireworks/fireworksHost';
import {type Section} from '@/content/sections';
import {isPhoneWidth} from '../widths';

/** The home page, as its route renders it, on the page skeleton */
export const renderHomePage = () =>
  render(
    <PageSkeleton isHome>
      <HomePage />
    </PageSkeleton>,
  );

export const isPhone = () => isPhoneWidth(window.innerWidth);

export const header = () => page.getByRole('banner').element();
export const brand = () => page.getByRole('link', {name: BRAND_LABEL});
export const headerLinks = () =>
  page.getByRole('navigation', {name: HEADER_NAV_LABEL}).getByRole('link');
export const seal = () => page.getByRole('banner').getByRole('button');
export const rail = () => page.getByRole('navigation', {name: RAIL_LABEL});
export const railDot = (section: Section) =>
  rail().getByRole('link', {name: railDotLabel(section)});
/** A dot's circle: what shows of the dot */
export const dotCircle = (section: Section) =>
  railDot(section).element().firstElementChild as HTMLElement;
export const sectionTitle = (section: Section) =>
  page.getByRole('heading', {level: 2, name: section.title, exact: true});
/** A section's box, found by its address: About has no title */
export const sectionOf = (section: Section) =>
  document.getElementById(section.id) as HTMLElement;
/** A tooltip's label box, found by its text */
export const tooltip = (label: string) =>
  page.getByText(label, {exact: true}).first();

/** What a CSS colour resolves to on this page, as `rgb(…)` */
export const resolveColour = (value: string) => {
  const probe = document.createElement('i');
  probe.style.color = value;
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
};

const lightness = (colour: string) => {
  const [red, green, blue] = (colour.match(/[\d.]+/g) ?? []).map(Number);
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
};

/** Whether the page shows ink: its paper is dark */
export const pageIsInk = () =>
  lightness(getComputedStyle(document.body).backgroundColor) < 0.5;

/** How light the paper at the sides and the sheet are */
export const paperLightness = () => ({
  desk: lightness(getComputedStyle(document.body).backgroundColor),
  sheet: lightness(
    getComputedStyle(document.querySelector('main')!).backgroundColor,
  ),
});

/** Whether the element is drawn on screen: displayed and not see-through */
export const isShown = (element: Element) =>
  element.getClientRects().length > 0 &&
  getComputedStyle(element).visibility !== 'hidden';

/** Scroll the window to `top` at once, whatever the page's smooth scrolling. */
export const scrollToInstantly = async (top: number) => {
  window.scrollTo({top, behavior: 'instant'});
  await nextFrames(2);
};

/** Scroll a section's start to `share` of the window's height from its top. */
export const scrollSectionTo = (section: Section, share: number) =>
  scrollToInstantly(sectionOf(section).offsetTop - window.innerHeight * share);

export const maxScroll = () =>
  document.documentElement.scrollHeight - window.innerHeight;

/** Wait for the browser to draw `count` frames. */
export const nextFrames = (count = 2) =>
  new Promise<void>(resolve => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(count);
  });

/** The reader goes to another window or app: the page's window loses focus. */
export const leaveWindow = async () => {
  window.dispatchEvent(new Event('blur'));
  await nextFrames(2);
};

/** The reader comes back from another window or app: the page's window has focus again. */
export const comeBackToWindow = async () => {
  window.dispatchEvent(new Event('focus'));
  await nextFrames(2);
};

/** How a header link looks */
export const linkLook = (link: Element) => {
  const {content, backgroundColor, height} = getComputedStyle(link, '::after');
  return {
    dark: getComputedStyle(link).color === resolveColour('var(--ink)'),
    underlined:
      content !== 'none' &&
      backgroundColor === resolveColour('var(--accent)') &&
      parseFloat(height) >= 1,
  };
};

/** How each header link looks now */
export const linkLooks = () => headerLinks().elements().map(linkLook);

/** How a rail dot looks: filled or hollow, and its size in pixels */
export const dotLook = (circle: Element) =>
  `${getComputedStyle(circle).backgroundColor === resolveColour('var(--accent)') ? 'filled' : 'hollow'} ${Math.round(circle.getBoundingClientRect().width)}`;

/** Each rail dot's look, top to bottom */
export const dotLooks = () =>
  rail()
    .getByRole('link')
    .elements()
    .map(dot => dotLook(dot.firstElementChild!));

/** Where a dot sits on the rail, from 0 (top) to 1 (bottom) */
export const dotPosition = (dot: Element) => {
  const {top: railTop, height: railHeight} = rail()
    .element()
    .getBoundingClientRect();
  const {top, height} = dot.getBoundingClientRect();
  return (top + height / 2 - railTop) / railHeight;
};

/** How far down the rail the red fill reaches, from 0 to 1 */
export const fillShare = () => {
  const railElement = rail().element();
  // The rail draws its track, then the red fill over it
  const fill = railElement.querySelectorAll(':scope > div')[1];
  return (
    fill.getBoundingClientRect().height /
    railElement.getBoundingClientRect().height
  );
};

/** The index of the current section, as the header's underline shows it */
export const currentIndex = () =>
  linkLooks().findIndex(({underlined}) => underlined);

/** Wait until `index` is the current section, in the header and, on desktop, on the rail (a phone has none). */
export const expectCurrent = async (index: number) => {
  await expect.poll(currentIndex).toBe(index);
  if (isPhone()) return;
  await expect
    .poll(() => dotLooks().map(look => look.endsWith('11')))
    .toEqual(dotLooks().map((_, dotIndex) => dotIndex === index));
};

/** Whether a motion is one of a moving drawing's own, which its player starts on a moving part */
export const isDrawingsOwnMotion = (animation: Animation) => {
  if (animation instanceof CSSTransition || animation instanceof CSSAnimation) {
    return false;
  }
  const target = (animation.effect as KeyframeEffect | null)?.target;
  return Boolean(target?.closest(`[${MOTION_DATA_ATTRIBUTE}]`));
};

/** The CSS transitions and animations playing on an element, with their lengths in ms */
export const motionsOn = (element: Element) =>
  element.getAnimations().map(motionOf);

/** The CSS transitions and animations playing anywhere on the page */
export const motionsOnPage = () =>
  document
    .getAnimations()
    // A moving drawing's own motions, which a script starts, are held by its own tests
    .filter(animation => !isDrawingsOwnMotion(animation))
    .map(motionOf);

/** The transitions playing anywhere on the page: what fades from one look to another */
export const transitionsOnPage = () =>
  document
    .getAnimations()
    .filter(animation => animation instanceof CSSTransition)
    .map(motionOf);

/**
 * The transitions that play while `action` runs, on `element` and inside it,
 * gathered every frame: a slow click can outlast a short fade, so the
 * transitions still playing once it returns can miss some. With `during`,
 * only the frames it holds for are gathered.
 */
export const transitionsStartedBy = async (
  action: () => Promise<void>,
  element: Element = document.documentElement,
  during: () => boolean = () => true,
) => {
  const seen = new Set<Animation>();
  let gathering = true;
  const gather = () => {
    if (during()) {
      element
        .getAnimations({subtree: true})
        .filter(animation => animation instanceof CSSTransition)
        .forEach(transition => seen.add(transition));
    }
    if (gathering) requestAnimationFrame(gather);
  };
  gather();
  await action();
  await nextFrames();
  gathering = false;
  return [...seen].map(motionOf);
};

const motionOf = (animation: Animation) => ({
  name:
    animation instanceof CSSTransition
      ? animation.transitionProperty
      : animation instanceof CSSAnimation
        ? animation.animationName
        : '',
  duration: Number(animation.effect?.getTiming().duration ?? 0),
});

/**
 * Wait for `motion` to play on an element: it starts on the next frames.
 * It watches from the moment it is called, so a test can call it before the
 * action that starts a short motion and await it after: `expect.poll` on its
 * own reads nothing until it is awaited, and by the time a slow machine has
 * reported a pointer's arrival, a 0.25 s transition can be over.
 */
export const expectMotion = (
  element: () => Element,
  motion: {name: string; duration: number},
): Promise<void> => {
  const watching = Promise.resolve(
    expect
      .poll(() => motionsOn(element()), {interval: 16, timeout: 2000})
      .toContainEqual(motion),
  );
  // The test awaits it and reports a miss; until then, a miss isn't reported twice
  void watching.catch(() => undefined);
  return watching;
};

/** Click a link, then record the window's scroll position every frame for `durationMs`. */
export const clickAndTrackScroll = (link: HTMLElement, durationMs: number) =>
  new Promise<number[]>(resolve => {
    const samples = [window.scrollY];
    link.click();
    const start = performance.now();
    const sample = () => {
      samples.push(window.scrollY);
      if (performance.now() - start < durationMs) {
        requestAnimationFrame(sample);
      } else {
        resolve(samples);
      }
    };
    requestAnimationFrame(sample);
  });

/** Wait until a section's start is at the top of the window. */
export const expectSectionAtTop = (section: Section) =>
  expect
    .poll(() => Math.abs(sectionOf(section).getBoundingClientRect().top), {
      timeout: 3000,
    })
    .toBeLessThan(2);

/** A rectangle in the window, in CSS pixels */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The canvases the fireworks draw on */
export const fireworksCanvases = () =>
  Array.from(document.querySelectorAll('canvas'));

/**
 * What the fireworks have drawn across the window now, at the canvases' pixel
 * ratio: each canvas's picture, read from the worker that draws it, copied to
 * where the canvas sits. Empty before the worker has drawn.
 */
const fireworksLayer = async () => {
  const frames = await readFireworksFrames();
  const canvases = fireworksCanvases();
  const ratio =
    (frames.find(frame => frame !== null)?.height ?? window.innerHeight) /
    window.innerHeight;
  const layer = document.createElement('canvas');
  layer.width = Math.round(window.innerWidth * ratio);
  layer.height = Math.round(window.innerHeight * ratio);
  const context = layer.getContext('2d')!;
  frames.forEach((frame, index) => {
    if (!frame) return;
    const {left} = canvases[index].getBoundingClientRect();
    context.drawImage(frame, Math.round(left * ratio), 0);
    frame.close();
  });
  return {layer, context, ratio};
};

/** The canvases' pixel ratio: canvas pixels per CSS pixel */
export const fireworksRatio = async () => (await fireworksLayer()).ratio;

/** How many of the window's pixels in `box` the fireworks have drawn on */
export const drawnPixels = async (box?: Box) => {
  const {layer, context, ratio} = await fireworksLayer();
  const {width: layerWidth, height: layerHeight} = layer;
  const {left, top, width, height} = box ?? {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight,
  };
  // Only the part of the box inside the window: a box above or beside it counts none of its pixels
  const x = Math.max(0, Math.floor(left * ratio));
  const y = Math.max(0, Math.floor(top * ratio));
  const columns = Math.min(layerWidth, Math.ceil((left + width) * ratio)) - x;
  const rows = Math.min(layerHeight, Math.ceil((top + height) * ratio)) - y;
  if (columns <= 0 || rows <= 0) return 0;
  const {data} = context.getImageData(x, y, columns, rows);
  let count = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count++;
  return count;
};

/** What the fireworks have drawn across the window now, a row of pixels after another */
export const fireworksImage = async () => {
  const {layer, context} = await fireworksLayer();
  return context.getImageData(0, 0, layer.width, layer.height);
};

/** The fireworks' pixels across the window now */
export const fireworksPixels = async () => (await fireworksImage()).data;

/** A box's rectangle in the window */
export const boxOf = (element: Element): Box => {
  const {left, top, width, height} = element.getBoundingClientRect();
  return {left, top, width, height};
};

/** Boxes sit one to a row, top to bottom, all as wide as the first. */
export const expectOneToARow = (elements: readonly Element[]) => {
  const boxes = elements.map(element => element.getBoundingClientRect());
  for (let i = 1; i < boxes.length; i++) {
    expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
    expect(boxes[i].left).toBe(boxes[0].left);
    expect(boxes[i].width).toBe(boxes[0].width);
  }
};

/**
 * Four boxes sit two to a row, left to right and then top to bottom, all the
 * same width, and the two in a row the same height.
 */
export const expectTwoToARow = (elements: readonly Element[]) => {
  const [first, second, third, fourth] = elements.map(element =>
    element.getBoundingClientRect(),
  );
  for (const [left, right] of [
    [first, second],
    [third, fourth],
  ]) {
    expect(right.top).toBe(left.top);
    expect(right.left).toBeGreaterThan(left.right);
    expect(right.height).toBe(left.height);
  }
  expect(third.top).toBeGreaterThan(first.bottom);
  expect(third.left).toBe(first.left);
  for (const box of [second, third, fourth]) {
    expect(box.width).toBe(first.width);
  }
};
