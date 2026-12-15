/**
 * Helpers for the home page's component tests: render the page, find its
 * parts the way a reader does, and measure what the reader sees in the
 * browser (colours, sizes, positions, scrolling, the fireworks' pixels).
 */
import {expect} from 'vitest';
import {page} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import HomePage from '@/app/page';
import {MOTION_DATA_ATTRIBUTE} from '@/components/site/drawings/constants';
import {
  BRAND_LABEL,
  HEADER_NAV_LABEL,
  RAIL_LABEL,
} from '@/components/site/page-shell/constants';
import {railDotLabel} from '@/components/site/page-shell/sectionNames';
import {type Section} from '@/content/sections';
import {isPhoneWidth} from '../widths';

export const renderHomePage = () => render(<HomePage />);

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

const motionOf = (animation: Animation) => ({
  name:
    animation instanceof CSSTransition
      ? animation.transitionProperty
      : animation instanceof CSSAnimation
        ? animation.animationName
        : '',
  duration: Number(animation.effect?.getTiming().duration ?? 0),
});

/** Wait for `motion` to play on an element: it starts on the next frames. */
export const expectMotion = (
  element: () => Element,
  motion: {name: string; duration: number},
) =>
  expect
    .poll(() => motionsOn(element()), {interval: 16, timeout: 2000})
    .toContainEqual(motion);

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

/** The canvases' pixel ratio: canvas pixels per CSS pixel */
export const fireworksRatio = () =>
  fireworksCanvases()[0].height / window.innerHeight;

/**
 * What the fireworks have drawn across the window, at the canvases' pixel
 * ratio: every canvas copied to where it sits.
 */
const fireworksLayer = () => {
  const ratio = fireworksRatio();
  const layer = document.createElement('canvas');
  layer.width = Math.round(window.innerWidth * ratio);
  layer.height = Math.round(window.innerHeight * ratio);
  const context = layer.getContext('2d')!;
  for (const canvas of fireworksCanvases()) {
    if (canvas.width === 0) continue;
    const {left} = canvas.getBoundingClientRect();
    context.drawImage(canvas, Math.round(left * ratio), 0);
  }
  return {layer, context};
};

/** How many of the window's pixels in `box` the fireworks have drawn on */
export const drawnPixels = (box?: Box) => {
  const {layer, context} = fireworksLayer();
  const {width: layerWidth, height: layerHeight} = layer;
  const ratio = fireworksRatio();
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
export const fireworksImage = () => {
  const {layer, context} = fireworksLayer();
  return context.getImageData(0, 0, layer.width, layer.height);
};

/** The fireworks' pixels across the window now */
export const fireworksPixels = () => fireworksImage().data;

/** The average lightness (0 to 1) of what the fireworks have drawn */
export const fireworksLightness = () => {
  const data = fireworksPixels();
  let weighted = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha === 0) continue;
    const [red, green, blue] = [data[i], data[i + 1], data[i + 2]];
    weighted +=
      ((Math.max(red, green, blue) + Math.min(red, green, blue)) / 2 / 255) *
      alpha;
    total += alpha;
  }
  return total === 0 ? Number.NaN : weighted / total;
};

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
