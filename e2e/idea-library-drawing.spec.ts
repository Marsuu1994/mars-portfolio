// Spec: design/specs/drawings/idea-library-drawing.md
//
// The Ideas Library drawing's journeys, on the home page. Everything else is
// held by the component tests (test/README.md › Which layer).
import {type Locator, type Page, expect} from '@playwright/test';
import {readIdeaLibrary} from '../test/ideaLibrary';
import {openV1Page, test} from '../test/v1Page';

/** The box whose picture the drawing is */
const IDEA_LIBRARY = 'Ideas Library';

/** The SVG that plays, in the Ideas Library box */
const playingSvg = (page: Page) =>
  page
    .getByRole('region', {name: IDEA_LIBRARY, exact: true})
    .locator('svg')
    .first();

/** How the drawing is playing: where it is, and whether its clock runs */
const playback = (svg: Locator) =>
  svg.evaluate((element: SVGSVGElement) => ({
    time: element.getCurrentTime(),
    running: !element.animationsPaused(),
  }));

/** The steps of a round the drawing shows now: the plane in flight, the card filed as a spine, and the card found and pulled out */
const stepsShown = async (svg: Locator) => {
  const {
    plane,
    spine,
    card: {shown, tilt},
  } = await svg.evaluate(readIdeaLibrary);
  return {
    flying: plane.shown === 1,
    filed: spine.shown === 1,
    found: shown === 1 && tilt < -5,
  };
};

test('idea-library-drawing:J1 idea-library-drawing:J1-1 idea-library-drawing:J1-2 idea-library-drawing:J2 watching the drawing: in the window it plays a round, from the plane to the card found, and holds its last frame; scrolled away it pauses, and back it goes on', async ({
  page,
}) => {
  await openV1Page(page);
  const svg = playingSvg(page);
  let pausedAt = 0;

  await test.step('idea-library-drawing:A1 scroll to Projects until the Ideas Library box picture is in the window: it plays a round, from the plane flying to the card found, and holds its last frame', async () => {
    await svg.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(svg)).running).toBe(true);
    await expect
      .poll(async () => (await stepsShown(svg)).flying, {timeout: 4000})
      .toBe(true);
    await expect
      .poll(async () => (await stepsShown(svg)).filed, {timeout: 8000})
      .toBe(true);
    await expect
      .poll(() => stepsShown(svg), {timeout: 8000})
      .toEqual({flying: false, filed: false, found: true});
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
