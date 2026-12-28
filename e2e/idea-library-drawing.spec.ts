// Spec: design/specs/drawings/idea-library-drawing.md
//
// The Ideas Library drawing's journeys, on the home page. Everything else is
// held by the component tests (`.claude/rules/common/tests.md › Which layer`).
import {type Page, expect} from '@playwright/test';
import {playback} from '../test/drawingPlayback';
import {openHomePage, test} from '../test/homePage';

/** The box whose picture the drawing is */
const IDEA_LIBRARY = 'Ideas Library';

/** The drawing that plays, in the Ideas Library box */
const playingDrawing = (page: Page) =>
  page
    .getByRole('region', {name: IDEA_LIBRARY, exact: true})
    .getByRole('img')
    .first();

test('idea-library-drawing:J1 idea-library-drawing:J1-1 idea-library-drawing:J1-2 idea-library-drawing:J2 watching the drawing: in the window it plays; scrolled away it pauses, and back it goes on', async ({
  page,
}) => {
  await openHomePage(page);
  const drawing = playingDrawing(page);
  let pausedAt = 0;

  await test.step('idea-library-drawing:A1 scroll to Projects until the Ideas Library box picture is in the window: it plays', async () => {
    await drawing.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(drawing)).running).toBe(true);
  });

  await test.step('idea-library-drawing:A1 scroll away, back to the top of the page: it pauses', async () => {
    await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await expect
      .poll(async () => (await playback(drawing)).running)
      .toBe(false);
    ({time: pausedAt} = await playback(drawing));
  });

  await test.step('idea-library-drawing:A1 scroll back to it: it goes on from where it paused', async () => {
    await drawing.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(drawing)).running).toBe(true);
    const {time} = await playback(drawing);
    expect(time).toBeGreaterThanOrEqual(pausedAt);
    expect(time).toBeLessThan(pausedAt + 2);
  });
});
