// Spec: design/specs/product-section.md
// Spec: design/specs/common/display-box.md
//
// The product section's journeys, on the home page. Everything else is held
// by the component and unit tests (test/README.md › Which layer).
import {type Locator, type Page, expect} from '@playwright/test';
import {
  NEXT_CASE_LABEL,
  PREVIOUS_CASE_LABEL,
  carouselLabel,
  caseLabel,
} from '../src/components/ui/display-box/constants';
import {DemoVersion, PRODUCT_DEMO} from '../src/content/productSection';
import {SECTIONS} from '../src/content/sections';
import {swipeWithFinger} from '../test/fingerSwipe';
import {readDrawing} from '../test/specBoundAutonomy';
import {isPhone, openV1Page, sectionTitle, test} from '../test/v1Page';

const [, WORKBENCH] = SECTIONS;

/** The cards' names, in order, as the spec writes them (SEC-5) */
const CARD_NAMES = ['Design', 'Engineering', 'Product', 'Future'];
const [DESIGN, ENGINEERING] = CARD_NAMES;

const card = (page: Page, name: string) =>
  page.getByRole('region', {name: carouselLabel(name), exact: true});
/** The position on a card's seal strip: `1 / 3` */
const position = (page: Page, name: string) =>
  card(page, name).getByText(/^\d+ \/ \d+$/);
const nextArrow = (page: Page, name: string) =>
  card(page, name).getByRole('button', {name: NEXT_CASE_LABEL});
const previousArrow = (page: Page, name: string) =>
  card(page, name).getByRole('button', {name: PREVIOUS_CASE_LABEL});
/** The drawing of one of a card's cases, counted from 1 */
const drawing = (page: Page, name: string, number: number) =>
  card(page, name).getByRole('group', {
    name: caseLabel(name, number, 3),
    exact: true,
  });

/** The demo video this width shows, by what it shows (DEMO-1) */
const demoFiles = (page: Page) =>
  PRODUCT_DEMO.videos[isPhone(page) ? DemoVersion.Mobile : DemoVersion.Desktop];
const demoVideo = (page: Page) => page.getByLabel(demoFiles(page).label);

/** How the demo video is playing: its file, where it is, and what it has played */
const playback = (video: Locator) =>
  video.evaluate((element: HTMLVideoElement) => ({
    file: new URL(element.currentSrc).pathname,
    paused: element.paused,
    ended: element.ended,
    time: element.currentTime,
    // Each unbroken stretch it has played, as [start, end] in seconds
    stretches: Array.from({length: element.played.length}, (_, index) => [
      element.played.start(index),
      element.played.end(index),
    ]),
  }));

/** Wait until the demo video plays on from where it is. */
const expectPlaying = async (video: Locator) => {
  const {time: from} = await playback(video);
  await expect
    .poll(async () => {
      const {paused, time} = await playback(video);
      return !paused && time > from;
    })
    .toBe(true);
};

/**
 * Where a drawing's edges are in its drawing area, as shares of the area's
 * width: 0 is the area's left edge and 1 its right.
 */
const edgesInArea = (target: Locator) =>
  target.evaluate(element => {
    const area = element.parentElement!.parentElement!.getBoundingClientRect();
    const {left, right} = element.getBoundingClientRect();
    return {
      left: (left - area.left) / area.width,
      right: (right - area.left) / area.width,
    };
  });

/** Swipes a finger to the left across `target`, far enough to reach what is on its right. */
const swipeLeft = async (page: Page, target: Locator) => {
  const box = await target.boundingBox();
  if (!box) throw new Error('Nothing to swipe');
  const {x, y, width, height} = box;
  const session = await page.context().newCDPSession(page);
  await swipeWithFinger(session, x + width / 2, y + height / 2, width * 0.6);
  await session.detach();
};

test('product-section:J5 product-section:J5-1 product-section:J5-2 product-section:J5-3 product-section:J5-4 product-section:J5-5 product-section:J6 product-section:J6-1 looking through the cases: to the last case and back by the peeks, on to the next by key or swipe, then View more', async ({
  page,
}) => {
  await openV1Page(page);

  await test.step('display-box:BOX-14 scroll to Mars Workbench: every card shows its first case, 1 / 3', async () => {
    await sectionTitle(page, WORKBENCH).scrollIntoViewIfNeeded();
    for (const name of CARD_NAMES) {
      await expect(position(page, name)).toHaveText('1 / 3');
    }
  });

  await test.step('display-box:A4 click the peek on the Design card twice: it shows 3 / 3, and the second drawing peeks in on the left', async () => {
    await nextArrow(page, DESIGN).click();
    await expect(position(page, DESIGN)).toHaveText('2 / 3');
    await nextArrow(page, DESIGN).click();
    await expect(position(page, DESIGN)).toHaveText('3 / 3');
    await expect
      .poll(async () => (await edgesInArea(drawing(page, DESIGN, 3))).right)
      .toBeCloseTo(1, 2);
    const {left, right} = await edgesInArea(drawing(page, DESIGN, 2));
    expect(left).toBeLessThan(0);
    expect(right).toBeGreaterThan(0);
    expect(right).toBeLessThan(0.5);
  });

  await test.step('display-box:A4 click that peek on the left: the Design card shows 2 / 3', async () => {
    await previousArrow(page, DESIGN).click();
    await expect(position(page, DESIGN)).toHaveText('2 / 3');
  });

  if (isPhone(page)) {
    await test.step('display-box:A6 swipe the Engineering card drawing area to the left: it shows 2 / 3, and the Design card is still at 2 / 3', async () => {
      await swipeLeft(page, drawing(page, ENGINEERING, 1));
      await expect(position(page, ENGINEERING)).toHaveText('2 / 3');
      await expect(position(page, DESIGN)).toHaveText('2 / 3');
    });
  } else {
    await test.step('display-box:A7 focus the Engineering card drawing area and press the right arrow key: it shows 2 / 3, and the Design card is still at 2 / 3', async () => {
      await drawing(page, ENGINEERING, 1).focus();
      await page.keyboard.press('ArrowRight');
      await expect(position(page, ENGINEERING)).toHaveText('2 / 3');
      await expect(position(page, DESIGN)).toHaveText('2 / 3');
    });
  }

  await test.step('product-section:A8 click View more on the Engineering card: the Coming soon banner shows', async () => {
    await card(page, ENGINEERING)
      .getByRole('button', {name: 'View more'})
      .click();
    await expect(page.getByText('Coming soon', {exact: true})).toBeVisible();
  });
});

test('product-section:J3 product-section:J3-1 product-section:J3-2 product-section:J3-3 product-section:J3-4 product-section:J3-5 product-section:J4 product-section:J4-1 watching the demo: it plays once in the window, pauses when scrolled past, goes on when back, and plays again from Replay', async ({
  page,
}) => {
  await openV1Page(page);
  const video = demoVideo(page);
  let pausedAt = 0;

  await test.step('product-section:A9 scroll to Mars Workbench until the demo video is in the window: its version plays from the start', async () => {
    await video.scrollIntoViewIfNeeded();
    await expectPlaying(video);
    const {file, stretches} = await playback(video);
    expect(file).toBe(demoFiles(page).video);
    expect(stretches[0][0]).toBeLessThan(0.05);
  });

  await test.step('product-section:A9 scroll on down to the section cards, until less than half of it is in the window: it pauses', async () => {
    await card(page, ENGINEERING).scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(video)).paused).toBe(true);
    ({time: pausedAt} = await playback(video));
  });

  await test.step('product-section:A9 scroll back up to it: it goes on from where it paused', async () => {
    await video.scrollIntoViewIfNeeded();
    await expectPlaying(video);
    const {time, stretches} = await playback(video);
    expect(time).toBeGreaterThan(pausedAt);
    expect(stretches).toHaveLength(1);
  });

  await test.step('product-section:DEMO-6 let it play to the end: it stays on its last picture, and the Replay button shows', async () => {
    // Skip ahead to its last moment rather than wait out the whole video
    await video.evaluate((element: HTMLVideoElement) => {
      element.currentTime = element.duration - 0.3;
    });
    await expect.poll(async () => (await playback(video)).ended).toBe(true);
    await expect(page.getByRole('button', {name: 'Replay'})).toBeVisible();
  });

  await test.step('product-section:A10 click Replay: the video plays again from the start', async () => {
    await page.getByRole('button', {name: 'Replay'}).click();
    await expect(page.getByRole('button', {name: 'Replay'})).toHaveCount(0);
    await expectPlaying(video);
    expect((await playback(video)).time).toBeLessThan(2);
  });
});

/** The Engineering card's first drawing: the SVG that plays */
const engineeringDrawing = (page: Page) =>
  drawing(page, ENGINEERING, 1).locator('svg').first();
/** How the drawing is playing: where it is, and whether its clock runs */
const drawingPlayback = (svg: Locator) =>
  svg.evaluate((element: SVGSVGElement) => ({
    time: element.getCurrentTime(),
    running: !element.animationsPaused(),
  }));
/** Each gate's lock, as one word: shut, open, or shut and red */
const lockWords = async (svg: Locator) => {
  const {locks} = await svg.evaluate(readDrawing);
  return Object.fromEntries(
    Object.entries(locks).map(([name, {open, red}]) => [
      name,
      red ? 'red' : open ? 'open' : 'shut',
    ]),
  );
};

test('product-section:J7 product-section:J7-1 product-section:J7-2 product-section:J7-3 product-section:J7-4 product-section:J8 watching the Engineering drawing: it plays from its first frame in the window, fails at INT, pauses when scrolled away, goes on when back, and stays on the shipped frame', async ({
  page,
}) => {
  await openV1Page(page);
  const svg = engineeringDrawing(page);
  let pausedAt = 0;

  await test.step('product-section:A12 scroll to Mars Workbench until the Engineering drawing is in the window: it plays from its first frame, all four locks shut, and in the first round INT turns red while the other three open', async () => {
    await drawing(page, ENGINEERING, 1).scrollIntoViewIfNeeded();
    await expect
      .poll(async () => (await drawingPlayback(svg)).running)
      .toBe(true);
    expect((await drawingPlayback(svg)).time).toBeLessThan(1.5);
    expect(await lockWords(svg)).toEqual({
      UNIT: 'shut',
      COMP: 'shut',
      INT: 'shut',
      E2E: 'shut',
    });
    await expect
      .poll(() => lockWords(svg), {timeout: 8000})
      .toEqual({UNIT: 'open', COMP: 'open', INT: 'red', E2E: 'open'});
  });

  await test.step('product-section:A12 scroll back up until less than half of it is in the window: it pauses', async () => {
    await sectionTitle(page, WORKBENCH).scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await expect
      .poll(async () => (await drawingPlayback(svg)).running)
      .toBe(false);
    ({time: pausedAt} = await drawingPlayback(svg));
  });

  await test.step('product-section:A12 scroll down to it again: it goes on from where it paused', async () => {
    await drawing(page, ENGINEERING, 1).scrollIntoViewIfNeeded();
    await expect
      .poll(async () => (await drawingPlayback(svg)).running)
      .toBe(true);
    const {time} = await drawingPlayback(svg);
    expect(time).toBeGreaterThanOrEqual(pausedAt);
    expect(time).toBeLessThan(pausedAt + 2);
  });

  await test.step('product-section:MO-10 let it play to the end: it stays on the shipped frame, all four locks open', async () => {
    // Skip ahead past its end rather than wait out the whole play
    await svg.evaluate((element: SVGSVGElement) => element.setCurrentTime(20));
    await expect
      .poll(() => lockWords(svg))
      .toEqual({UNIT: 'open', COMP: 'open', INT: 'open', E2E: 'open'});
    expect((await svg.evaluate(readDrawing)).signals).toHaveLength(0);
  });
});
