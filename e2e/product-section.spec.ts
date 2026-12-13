// Spec: design/specs/product-section.md
//
// The product section's journeys, on the home page. Everything else is held
// by the component and unit tests (test/README.md › Which layer).
import {type Locator, type Page, expect} from '@playwright/test';
import {DemoVersion, PRODUCT_DEMO} from '../src/content/productSection';
import {isPhone, openV1Page, test} from '../test/v1Page';

/** The Engineering card, by the name on its seal strip: it holds one case, so it is named by that alone */
const ENGINEERING = 'Engineering';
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
