/**
 * Helpers for the home page's e2e tests, `e2e/home.spec.ts` and each
 * section's spec: their fixture, where the page's parts are, and what a
 * reader sees of them, measured in the browser.
 */
import {type Page, test as base, expect} from '@playwright/test';
import {
  BRAND_LABEL,
  HEADER_NAV_LABEL,
  HOME_PATH,
  RAIL_LABEL,
} from '../src/components/site/page-shell/constants';
import {railDotLabel} from '../src/components/site/page-shell/sectionNames';
import {SECTION_CARDS} from '../src/content/productSection';
import {PROJECTS} from '../src/content/projectsSection';
import {SECTIONS, type Section} from '../src/content/sections';
import {WORK_STAGES} from '../src/content/workSection';
import {WIDE_DESKTOP_SCREEN, isPhoneWidth} from './widths';

export {HOME_PATH};

/**
 * Workaround (WebKit's Linux port, which Playwright's `webkit` runs): with
 * the fireworks drawn on an offscreen canvas in a worker, its page process
 * aborts within seconds in about a third of the journeys, and the test fails
 * with "Target crashed". Taking the canvas handoff away leaves the page as a
 * browser without it shows it: no fireworks, which no journey asserts (the
 * component tests hold them, in Chromium).
 */
const withoutFireworks = () => {
  Reflect.deleteProperty(
    HTMLCanvasElement.prototype,
    'transferControlToOffscreen',
  );
};

/** The cover of an article's YouTube video, through the site's own image address, and the picture that stands in for it, so that no test needs YouTube */
const YOUTUBE_COVER = /_next\/image\?url=.*ytimg/;
const COVER_STAND_IN = 'public/workbench-demo-desktop-poster.webp';

/**
 * Every test fails on a console error, and on a page that scrolls sideways
 * (`.claude/rules/project/tests.md › e2e`). A test that causes an error on
 * purpose, such as the browser's note that a missing page answered 404, names
 * the errors it expects in `expectedConsoleErrors`. In WebKit, every tab the
 * test opens shows no fireworks (`withoutFireworks`), the first and any other.
 */
export const test = base.extend<{
  pageChecks: void;
  expectedConsoleErrors: RegExp[];
}>({
  expectedConsoleErrors: [[], {option: true}],
  pageChecks: [
    async ({page, browserName, expectedConsoleErrors}, use) => {
      if (browserName === 'webkit') {
        await page.context().addInitScript(withoutFireworks);
      }
      await page.route(YOUTUBE_COVER, route =>
        route.fulfill({path: COVER_STAND_IN}),
      );
      const errors: string[] = [];
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', error => errors.push(error.message));
      await use();
      expect(
        errors.filter(
          error => !expectedConsoleErrors.some(pattern => pattern.test(error)),
        ),
      ).toEqual([]);
      const scrollsSideways = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      );
      expect(scrollsSideways).toBe(false);
    },
    {auto: true},
  ],
});

/**
 * Open the home page, at `hash` when given, and wait for its scripts and
 * fonts. Not for the network to go idle: Chromium preloads only part of the
 * demo video and keeps its request open, so the network goes idle about 15
 * seconds late on desktop, and never while the video plays.
 */
export const openHomePage = async (page: Page, hash = '') => {
  await page.goto(`${HOME_PATH}${hash}`);
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready);
};

export const isPhone = (page: Page) =>
  isPhoneWidth(page.viewportSize()?.width ?? 0);

/**
 * Resize a desktop project's page, in either engine, to the wide desktop,
 * 1440 px wide, for a journey step whose item differs there
 * (`.claude/rules/project/tests.md › Wide desktop`). The page keeps that size for the rest of its test.
 */
export const resizeToWideDesktop = async (page: Page) => {
  if (isPhone(page)) {
    throw new Error('Only a desktop project resizes to 1440');
  }
  await page.setViewportSize(WIDE_DESKTOP_SCREEN);
};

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

/** One of the seal's two characters, 墨 or 纸 */
export const sealCharacter = (page: Page, character: string) =>
  seal(page).getByText(character, {exact: true});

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

/** Whether the page shows ink: its paper is dark. */
export const pageIsInk = (page: Page) =>
  page.evaluate(() => {
    const [red, green, blue] = (
      getComputedStyle(document.body).backgroundColor.match(/\d+/g) ?? []
    ).map(Number);
    return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 < 0.5;
  });

/** A section, by its address: About has no title to find it by */
export const sectionOf = (page: Page, section: Section) =>
  page.locator(`#${section.id}`);

/** A section's top edge in the window */
export const sectionTop = async (page: Page, section: Section) =>
  (await sectionOf(page, section).boundingBox())?.y ?? Number.NaN;

/** Whether each rail dot is filled red, top to bottom */
export const dotsFilled = (page: Page) =>
  page.evaluate(railName => {
    const red = getComputedStyle(
      document.querySelector('header button > span')!,
    ).backgroundColor;
    return Array.from(
      document.querySelectorAll(`nav[aria-label="${railName}"] a > span`),
    ).map(circle => getComputedStyle(circle).backgroundColor === red);
  }, RAIL_LABEL);

/** How far down the rail the red fill reaches, from 0 to 1 */
export const fillShare = (page: Page) =>
  page.evaluate(railName => {
    const rail = document.querySelector(`nav[aria-label="${railName}"]`)!;
    // The rail draws its track, then the red fill over it
    const fill = rail.querySelectorAll(':scope > div')[1];
    return (
      fill.getBoundingClientRect().height / rail.getBoundingClientRect().height
    );
  }, RAIL_LABEL);

/**
 * Wait until `index` is the current section: its header link alone is
 * underlined in red, and on desktop its dot alone is the big one (a phone has
 * no rail).
 */
export const expectCurrent = (page: Page, index: number) =>
  expect
    .poll(() =>
      page.evaluate(
        ({headerName, railName}) => {
          const red = getComputedStyle(
            document.querySelector('header button > span')!,
          ).backgroundColor;
          const underlined = Array.from(
            document.querySelectorAll(`nav[aria-label="${headerName}"] a`),
          ).map(link => {
            const {content, backgroundColor} = getComputedStyle(
              link,
              '::after',
            );
            return content !== 'none' && backgroundColor === red;
          });
          const big = Array.from(
            document.querySelectorAll(`nav[aria-label="${railName}"] a > span`),
          ).map(circle => circle.getBoundingClientRect().width > 9);
          return {underlined, big};
        },
        {headerName: HEADER_NAV_LABEL, railName: RAIL_LABEL},
      ),
    )
    .toEqual({
      underlined: SECTIONS.map((_, linkIndex) => linkIndex === index),
      big: SECTIONS.map((_, dotIndex) => !isPhone(page) && dotIndex === index),
    });

/** Wait until the page is scrolled to its bottom. */
export const expectAtBottom = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollHeight -
          window.innerHeight -
          window.scrollY,
      ),
    )
    .toBeLessThan(2);

/** The case a box on the home page shows, read off the sections' content by the box's name */
export const caseOfBox = (name: string) =>
  [SECTION_CARDS, PROJECTS, WORK_STAGES].flat().find(box => box.name === name)!
    .cases[0];
