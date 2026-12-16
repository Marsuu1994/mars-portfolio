// Spec: design/specs/product-section.md
//
// The product section's journeys, on the home page. Everything else is held
// by the component and unit tests (test/README.md › Which layer).
import {type Locator, type Page, expect} from '@playwright/test';
import {
  NEXT_CASE_LABEL,
  PREVIOUS_CASE_LABEL,
} from '../src/components/ui/display-box/constants';
import {DemoVersion, PRODUCT_DEMO} from '../src/content/productSection';
import {SECTIONS} from '../src/content/sections';
import {isPhone, openHomePage, sectionTitle, test} from '../test/homePage';

const [, WORKBENCH] = SECTIONS;

/** The cards' names, in order, as the spec writes them (SEC-5) */
const CARD_NAMES = ['Design', 'Engineering', 'Product', 'Future'];
const [, ENGINEERING] = CARD_NAMES;

/** A card, which holds one case: a box named by its card's name */
const card = (page: Page, name: string) =>
  page.getByRole('region', {name, exact: true});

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

test('product-section:J5 product-section:J5-1 product-section:J5-2 product-section:J6 looking at the cases: every card shows its one case, then View more', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('product-section:R6 scroll to Mars Workbench: every card shows its one case, with no arrow and no position', async () => {
    await sectionTitle(page, WORKBENCH).scrollIntoViewIfNeeded();
    for (const name of CARD_NAMES) {
      await expect(card(page, name)).toBeVisible();
      for (const arrow of [PREVIOUS_CASE_LABEL, NEXT_CASE_LABEL]) {
        await expect(
          card(page, name).getByRole('button', {name: arrow}),
        ).toHaveCount(0);
      }
      await expect(card(page, name).getByText(/^\d+ \/ \d+$/)).toHaveCount(0);
    }
  });

  await test.step('product-section:A8 click View more on the Engineering card: the Coming soon banner shows', async () => {
    await card(page, ENGINEERING)
      .getByRole('button', {name: 'View more'})
      .click();
    await expect(page.getByText('Coming soon', {exact: true})).toBeVisible();
  });
});

test('product-section:J3 product-section:J3-1 product-section:J3-2 product-section:J3-3 product-section:J3-4 product-section:J3-5 product-section:J4 product-section:J4-1 watching the demo: it plays once in the window, pauses when scrolled past, goes on when back, and plays again from Replay', async ({
  page,
  browserName,
}) => {
  await openHomePage(page);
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

  // Workaround (WebKit's Linux port, which Playwright's `webkit` runs): its
  // GStreamer player, with other browsers busy beside it, now and then stops
  // on the video's last frame and never ends it, so neither `ended` nor the
  // Replay button comes. Safari plays through AVFoundation instead, and the
  // ending and Replay are held in Chromium here and by the component tests.
  if (browserName === 'webkit') return;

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
