/**
 * Helpers for the home page's e2e test (e2e/v1.spec.ts): where its parts are,
 * and what a reader sees of them, measured in the browser.
 */
import {type Locator, type Page, test as base, expect} from '@playwright/test';
import {
  BRAND_LABEL,
  HEADER_NAV_LABEL,
  RAIL_LABEL,
} from '../src/components/site/page-shell/constants';
import {railDotLabel} from '../src/components/site/page-shell/sectionNames';
import {SEAL_GLYPH} from '../src/components/ui/theme-toggle/constants';
import {Theme} from '../src/components/ui/theme/currentTheme';
import {SECTIONS, type Section} from '../src/content/sections';

export const V1_PATH = '/v1';

/** Below this width the page is laid out for a phone (design language › Widths). */
const SHEET_WIDTH = 900;

/**
 * Every test fails on a console error, and on a page that scrolls sideways
 * (test/README.md › e2e).
 */
export const test = base.extend<{pageChecks: void}>({
  pageChecks: [
    async ({page}, use) => {
      const errors: string[] = [];
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', error => errors.push(error.message));
      await use();
      expect(errors).toEqual([]);
      if (page.url().includes(V1_PATH)) {
        expect(await scrollsSideways(page)).toBe(false);
      }
    },
    {auto: true},
  ],
});

export const isPhone = (page: Page) =>
  (page.viewportSize()?.width ?? 0) < SHEET_WIDTH;

export const scrollsSideways = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );

export const headerLinks = (page: Page) =>
  page.getByRole('navigation', {name: HEADER_NAV_LABEL}).getByRole('link');
export const brand = (page: Page) =>
  page.getByRole('link', {name: BRAND_LABEL});
export const seal = (page: Page) =>
  page.getByRole('banner').getByRole('button');
export const rail = (page: Page) =>
  page.getByRole('navigation', {name: RAIL_LABEL});
export const railDot = (page: Page, section: Section) =>
  rail(page).getByRole('link', {name: railDotLabel(section)});
export const sectionTitle = (page: Page, section: Section) =>
  page.getByRole('heading', {level: 2, name: section.title, exact: true});
/** A section's box: the element its title sits in */
export const sectionOf = (page: Page, section: Section) =>
  page.locator('section', {has: sectionTitle(page, section)});

/** The seal's visible character */
export const sealGlyph = (page: Page, theme: Theme) =>
  seal(page).getByText(SEAL_GLYPH[theme]);

/** Whether the page shows ink: its paper is dark. */
export const pageIsInk = (page: Page) =>
  page.evaluate(() => {
    const [red, green, blue] = (
      getComputedStyle(document.body).backgroundColor.match(/\d+/g) ?? []
    ).map(Number);
    return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 < 0.5;
  });

/** The theme the system is set to in this test */
export const systemTheme = async (page: Page) =>
  (await page.evaluate(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  ))
    ? Theme.Ink
    : Theme.Paper;

/** The window's scroll position, and how far it can scroll */
export const scrollState = (page: Page) =>
  page.evaluate(() => ({
    scrollY: window.scrollY,
    maxScroll: document.documentElement.scrollHeight - window.innerHeight,
    viewportHeight: window.innerHeight,
  }));

/** Scroll to `top` at once, whatever the page's smooth scrolling. */
export const scrollToInstantly = async (page: Page, top: number) => {
  await page.evaluate(
    target => window.scrollTo({top: target, behavior: 'instant'}),
    top,
  );
  await expect
    .poll(async () => {
      const {scrollY, maxScroll} = await scrollState(page);
      return Math.abs(scrollY - Math.max(0, Math.min(top, maxScroll)));
    })
    .toBeLessThan(1);
};

/** A section's top edge in the window */
export const sectionTop = async (page: Page, section: Section) =>
  (await sectionOf(page, section).boundingBox())?.y ?? Number.NaN;

/** How a header link and a rail dot look, and how far the fill reaches */
export interface Chrome {
  links: {text: string; dark: boolean; underlined: boolean}[];
  dots: {position: number; size: number; filled: boolean}[];
  fill: number;
  rail: {centerY: number; right: number};
}

/** What the header's links and the rail show now, measured in the browser. */
export const readChrome = (page: Page): Promise<Chrome> =>
  page.evaluate(
    ({headerName, railName}) => {
      const resolveColour = (value: string) => {
        const probe = document.createElement('i');
        probe.style.color = value;
        document.body.append(probe);
        const colour = getComputedStyle(probe).color;
        probe.remove();
        return colour;
      };
      const ink = resolveColour('var(--ink)');
      const accent = resolveColour('var(--accent)');
      const links = Array.from(
        document.querySelectorAll(`nav[aria-label="${headerName}"] a`),
      ).map(link => {
        const after = getComputedStyle(link, '::after');
        return {
          text: link.textContent ?? '',
          dark: getComputedStyle(link).color === ink,
          underlined:
            after.content !== 'none' &&
            after.backgroundColor === accent &&
            parseFloat(after.height) >= 1,
        };
      });
      const railElement = document.querySelector(
        `nav[aria-label="${railName}"]`,
      )!;
      const railBox = railElement.getBoundingClientRect();
      const dots = Array.from(railElement.querySelectorAll('a')).map(dot => {
        const box = dot.getBoundingClientRect();
        const circle = dot.firstElementChild!;
        return {
          position: (box.top + box.height / 2 - railBox.top) / railBox.height,
          size: circle.getBoundingClientRect().width,
          filled: getComputedStyle(circle).backgroundColor === accent,
        };
      });
      // The rail draws its track, then the red fill over it
      const fillElement = railElement.querySelectorAll(':scope > div')[1];
      return {
        links,
        dots,
        fill: fillElement.getBoundingClientRect().height / railBox.height,
        rail: {centerY: railBox.top + railBox.height / 2, right: railBox.right},
      };
    },
    {headerName: HEADER_NAV_LABEL, railName: RAIL_LABEL},
  );

/** The index of the current section, as the header's underline shows it */
export const currentIndex = async (page: Page) =>
  (await readChrome(page)).links.findIndex(link => link.underlined);

/** Wait until `index` is the current section in the header and on the rail. */
export const expectCurrent = async (page: Page, index: number) => {
  await expect.poll(() => currentIndex(page)).toBe(index);
  await expect
    .poll(async () => (await readChrome(page)).dots.map(dot => dot.size > 9))
    .toEqual(SECTIONS.map((_, dotIndex) => dotIndex === index));
};

/** The CSS transitions and animations playing on an element now, with their lengths in ms */
export const motionsOn = (locator: Locator) =>
  locator.evaluate(element =>
    element.getAnimations().map(animation => ({
      name:
        animation instanceof CSSTransition
          ? animation.transitionProperty
          : animation instanceof CSSAnimation
            ? animation.animationName
            : '',
      duration: Number(animation.effect?.getTiming().duration ?? 0),
    })),
  );

/** Wait for `motion` to play on an element: it starts on the next frames. */
export const expectMotion = (
  locator: Locator,
  motion: {name: string; duration: number},
) =>
  expect
    .poll(() => motionsOn(locator), {intervals: [16], timeout: 2000})
    .toContainEqual(motion);

/**
 * A tooltip's label box, found by its text. Radix puts the box beside a
 * hidden copy of the label that carries the tooltip role, inside one wrapper.
 */
export const tooltip = (page: Page, label: string) =>
  page
    .getByRole('tooltip', {name: label, exact: true})
    .locator('xpath=..')
    .getByText(label, {exact: true})
    .first();

/** The motions playing anywhere on the page now */
export const motionsOnPage = (page: Page) =>
  page.evaluate(() =>
    document.getAnimations().map(animation => ({
      name:
        animation instanceof CSSTransition
          ? animation.transitionProperty
          : animation instanceof CSSAnimation
            ? animation.animationName
            : '',
      duration: Number(animation.effect?.getTiming().duration ?? 0),
    })),
  );

/**
 * Click a link and record the window's scroll position every frame after it,
 * for `durationMs`.
 */
export const clickAndTrackScroll = async (
  page: Page,
  link: Locator,
  durationMs: number,
) => {
  const handle = await link.elementHandle();
  return page.evaluate(
    ([element, duration]) =>
      new Promise<number[]>(resolve => {
        const samples = [window.scrollY];
        (element as HTMLElement).click();
        const start = performance.now();
        const sample = () => {
          samples.push(window.scrollY);
          if (performance.now() - start < duration) {
            requestAnimationFrame(sample);
          } else {
            resolve(samples);
          }
        };
        requestAnimationFrame(sample);
      }),
    [handle, durationMs] as const,
  );
};

/** A rectangle in the window, in CSS pixels */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** How many of the fireworks canvas's pixels in `box` have anything drawn on them */
export const drawnPixels = (page: Page, box?: Box) =>
  page.evaluate(area => {
    const canvas = document.querySelector('canvas')!;
    const ratio = canvas.width / window.innerWidth;
    const region = area ?? {
      x: 0,
      y: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    };
    const left = Math.max(0, Math.floor(region.x * ratio));
    const top = Math.max(0, Math.floor(region.y * ratio));
    const width = Math.min(
      canvas.width - left,
      Math.ceil(region.width * ratio),
    );
    const height = Math.min(
      canvas.height - top,
      Math.ceil(region.height * ratio),
    );
    if (width <= 0 || height <= 0) return 0;
    const {data} = canvas
      .getContext('2d')!
      .getImageData(left, top, width, height);
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count++;
    return count;
  }, box);

/** The average lightness (0 to 1) of what the fireworks canvas has drawn */
export const fireworksLightness = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector('canvas')!;
    const {data} = canvas
      .getContext('2d')!
      .getImageData(0, 0, canvas.width, canvas.height);
    let weighted = 0;
    let total = 0;
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha === 0) continue;
      const lightness =
        (Math.max(data[i], data[i + 1], data[i + 2]) +
          Math.min(data[i], data[i + 1], data[i + 2])) /
        2 /
        255;
      weighted += lightness * alpha;
      total += alpha;
    }
    return total === 0 ? Number.NaN : weighted / total;
  });

/** Wait for the browser to draw `frames` frames. */
export const nextFrames = (page: Page, frames = 2) =>
  page.evaluate(
    count =>
      new Promise<void>(resolve => {
        const step = (left: number) =>
          left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
        step(count);
      }),
    frames,
  );
