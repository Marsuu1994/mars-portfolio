// Spec: design/specs/spec-bound-autonomy-drawing.md
//
// The Spec-Bound Autonomy drawing's journeys, on the home page. Everything
// else is held by the component tests (test/README.md › Which layer).
import {type Locator, type Page, expect} from '@playwright/test';
import {
  carouselLabel,
  caseLabel,
} from '../src/components/ui/display-box/constants';
import {readDrawing} from '../test/specBoundAutonomy';
import {openV1Page, test} from '../test/v1Page';

/** The card whose first case the drawing is */
const ENGINEERING = 'Engineering';

/** The Engineering card's first case, the drawing's place */
const drawingCase = (page: Page) =>
  page
    .getByRole('region', {name: carouselLabel(ENGINEERING), exact: true})
    .getByRole('group', {name: caseLabel(ENGINEERING, 1, 3), exact: true});
/** The SVG that plays */
const playingSvg = (page: Page) => drawingCase(page).locator('svg').first();

/** How the drawing is playing: where it is, and whether its clock runs */
const playback = (svg: Locator) =>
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

test('spec-bound-autonomy-drawing:J1 spec-bound-autonomy-drawing:J1-1 spec-bound-autonomy-drawing:J1-2 spec-bound-autonomy-drawing:J2 watching the drawing: in the window it plays, INT fails in the first round and the build ships in the second; scrolled away it pauses, and back it goes on', async ({
  page,
}) => {
  await openV1Page(page);
  const svg = playingSvg(page);
  let pausedAt = 0;

  await test.step('spec-bound-autonomy-drawing:A1 scroll to Mars Workbench until the Engineering drawing is in the window: it plays, INT fails in the first round, and the build ships in the second', async () => {
    await drawingCase(page).scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(svg)).running).toBe(true);
    await expect
      .poll(() => lockWords(svg), {timeout: 8000})
      .toEqual({UNIT: 'open', COMP: 'open', INT: 'red', E2E: 'open'});
    await expect
      .poll(() => lockWords(svg), {timeout: 12000})
      .toEqual({UNIT: 'open', COMP: 'open', INT: 'open', E2E: 'open'});
  });

  await test.step('spec-bound-autonomy-drawing:A1 scroll away, back to the top of the page: it pauses', async () => {
    await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await expect.poll(async () => (await playback(svg)).running).toBe(false);
    ({time: pausedAt} = await playback(svg));
  });

  await test.step('spec-bound-autonomy-drawing:A1 scroll back to it: it goes on from where it paused', async () => {
    await drawingCase(page).scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(svg)).running).toBe(true);
    const {time} = await playback(svg);
    expect(time).toBeGreaterThanOrEqual(pausedAt);
    expect(time).toBeLessThan(pausedAt + 2);
  });
});
