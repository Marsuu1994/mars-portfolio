// Spec: design/specs/drawings/spec-bound-autonomy-drawing.md
//
// The Spec-Bound Autonomy drawing's journeys, on the home page. Everything
// else is held by the component tests (`.claude/rules/common/tests.md › Which layer`).
import {type Page, expect} from '@playwright/test';
import {playback} from '../test/drawingPlayback';
import {openHomePage, test} from '../test/homePage';

/** The card whose case the drawing is */
const ENGINEERING = 'Engineering';

/** The Engineering card's picture: the drawing's place */
const drawingCase = (page: Page) =>
  page
    .getByRole('region', {name: ENGINEERING, exact: true})
    .locator('> :nth-child(2)');
/** The drawing that plays */
const playingDrawing = (page: Page) =>
  drawingCase(page).getByRole('img').first();

test('spec-bound-autonomy-drawing:J1 spec-bound-autonomy-drawing:J1-1 spec-bound-autonomy-drawing:J1-2 spec-bound-autonomy-drawing:J2 watching the drawing: in the window it plays; scrolled away it pauses, and back it goes on', async ({
  page,
}) => {
  await openHomePage(page);
  const drawing = playingDrawing(page);
  let pausedAt = 0;

  await test.step('spec-bound-autonomy-drawing:A1 scroll to Mars Workbench until the Engineering drawing is in the window: it plays', async () => {
    await drawingCase(page).scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(drawing)).running).toBe(true);
  });

  await test.step('spec-bound-autonomy-drawing:A1 scroll away, back to the top of the page: it pauses', async () => {
    await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await expect
      .poll(async () => (await playback(drawing)).running)
      .toBe(false);
    ({time: pausedAt} = await playback(drawing));
  });

  await test.step('spec-bound-autonomy-drawing:A1 scroll back to it: it goes on from where it paused', async () => {
    await drawingCase(page).scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(drawing)).running).toBe(true);
    const {time} = await playback(drawing);
    expect(time).toBeGreaterThanOrEqual(pausedAt);
    expect(time).toBeLessThan(pausedAt + 2);
  });
});
