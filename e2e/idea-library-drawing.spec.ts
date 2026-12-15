// Spec: design/specs/drawings/idea-library-drawing.md
//
// The Ideas Library drawing's journeys, on the home page. Everything else is
// held by the component tests (test/README.md › Which layer).
import {type Page, expect} from '@playwright/test';
import {playback} from '../test/drawingPlayback';
import {openHomePage, test} from '../test/homePage';

/** The box whose picture the drawing is */
const IDEA_LIBRARY = 'Ideas Library';

/** The SVG that plays, in the Ideas Library box */
const playingSvg = (page: Page) =>
  page
    .getByRole('region', {name: IDEA_LIBRARY, exact: true})
    .locator('svg')
    .first();

test('idea-library-drawing:J1 idea-library-drawing:J1-1 idea-library-drawing:J1-2 idea-library-drawing:J2 watching the drawing: in the window it plays; scrolled away it pauses, and back it goes on', async ({
  page,
}) => {
  await openHomePage(page);
  const svg = playingSvg(page);
  let pausedAt = 0;

  await test.step('idea-library-drawing:A1 scroll to Projects until the Ideas Library box picture is in the window: it plays', async () => {
    await svg.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(svg)).running).toBe(true);
  });

  await test.step('idea-library-drawing:A1 scroll away, back to the top of the page: it pauses', async () => {
    await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await expect.poll(async () => (await playback(svg)).running).toBe(false);
    ({time: pausedAt} = await playback(svg));
  });

  await test.step('idea-library-drawing:A1 scroll back to it: it goes on from where it paused', async () => {
    await svg.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(svg)).running).toBe(true);
    const {time} = await playback(svg);
    expect(time).toBeGreaterThanOrEqual(pausedAt);
    expect(time).toBeLessThan(pausedAt + 2);
  });
});
