// Spec: design/specs/drawings/lake-sunset-drawing.md
//
// The lake sunset drawing's journeys, in an article. Everything else is held
// by the component tests (`.claude/rules/common/tests.md › Which layer`).
import {expect, test} from '@playwright/test';
import {ArticleBlockKind} from '../src/content/article';
import {detailHref, detailPageOf} from '../src/content/details';
import {Drawing} from '../src/content/drawings';
import {playback} from '../test/drawingPlayback';

/** The case whose article has the drawing */
const SLUG = 'mars-portfolio';
const LABEL = detailPageOf(SLUG)!
  .article!.body.filter(block => block.kind === ArticleBlockKind.Drawing)
  .find(({drawing}) => drawing === Drawing.LakeSunset)!.label;

test('lake-sunset-drawing:J1 lake-sunset-drawing:J1-1 lake-sunset-drawing:J1-2 lake-sunset-drawing:J2 watching the drawing: in the window it plays; scrolled away it pauses, and back it goes on', async ({
  page,
}) => {
  await page.goto(detailHref(SLUG));
  const drawing = page.getByRole('img', {name: LABEL}).first();
  let pausedAt = 0;

  await test.step('lake-sunset-drawing:A1 scroll until the drawing is in the window: it plays', async () => {
    await drawing.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(drawing)).running).toBe(true);
  });

  await test.step('lake-sunset-drawing:A1 scroll away, back to the top of the page: it pauses', async () => {
    await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
    await expect
      .poll(async () => (await playback(drawing)).running)
      .toBe(false);
    ({time: pausedAt} = await playback(drawing));
  });

  await test.step('lake-sunset-drawing:A1 scroll back to it: it goes on from where it paused', async () => {
    await drawing.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await playback(drawing)).running).toBe(true);
    const {time} = await playback(drawing);
    expect(time).toBeGreaterThanOrEqual(pausedAt);
    expect(time).toBeLessThan(pausedAt + 2);
  });
});
