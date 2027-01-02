// Spec: design/specs/drawings/lake-sunset-drawing.md
// Spec: design/specs/common/reduced-motion.md
//
// The drawing is tested for how it plays only, never for what it shows
// (`.claude/rules/project/tests.md › Displayed objects`).
import {beforeEach, describe, expect, it} from 'vitest';
import {commands, page} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {ArticleBlockKind} from '@/content/article';
import {detailPageOf} from '@/content/details';
import {Drawing} from '@/content/drawings';
import {CutEdge} from '../../../../../test/component/demoVideo';
import {
  comeBackToWindow,
  leaveWindow,
  pageIsInk,
  seal,
} from '../../../../../test/component/homePage';
import {
  SETTLE_MS,
  isDrawn,
  movingDrawing,
  smilIn,
} from '../../../../../test/component/movingDrawing';
import {wait} from '../../../../../test/component/productSection';
import {DetailPage} from '../../details-page/DetailPage';

/** About how long one time round lasts, in seconds (MO-3) */
const ROUND_LENGTH = 28;
/** A moment well into a round, in seconds, which a drawing that starts over falls back from */
const WELL_INTO_PLAY = 10;

/** The page of the case whose article has the drawing */
const {article: ARTICLE, ...PAGE} = detailPageOf('mars-portfolio')!;
const LABEL = ARTICLE!.body
  .filter(block => block.kind === ArticleBlockKind.Drawing)
  .find(({drawing}) => drawing === Drawing.LakeSunset)!.label;
const renderPage = () => render(<DetailPage {...PAGE} article={ARTICLE} />);

const {
  playingDrawing,
  stillSvg,
  playTime,
  setPlayTime,
  isRunning,
  animations,
  showShareOfDrawing,
  shareInWindow,
  expectPlaying,
  expectPaused,
} = movingDrawing(() =>
  page.getByRole('img', {name: LABEL}).first().element().closest('figure')!,
);

describe('the lake sunset drawing', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderPage();
    });

    it('lake-sunset-drawing:MO-1 lake-sunset-drawing:A1 out of the window the drawing waits on its beginning; half in the window it starts from there; less than half in the window pauses it, and it goes on from where it paused when back', async () => {
      // Out of the window, it waits on its beginning
      expect(shareInWindow()).toBeLessThan(0.5);
      await wait(SETTLE_MS);
      expect(isDrawn(playingDrawing())).toBe(true);
      expect(isDrawn(stillSvg())).toBe(false);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);

      // Less than half in the window, it still waits
      await showShareOfDrawing(0.3, CutEdge.Bottom);
      await wait(SETTLE_MS);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      // Half in the window, it plays from its beginning
      await showShareOfDrawing(0.6, CutEdge.Bottom);
      await expectPlaying();
      expect(playTime()).toBeLessThan(1);

      // Scrolled on until less than half is in, it pauses where it is, well into its play
      setPlayTime(WELL_INTO_PLAY);
      await showShareOfDrawing(0.3, CutEdge.Top);
      await expectPaused();
      const pausedAt = playTime();
      expect(pausedAt).toBeGreaterThanOrEqual(WELL_INTO_PLAY);
      await wait(SETTLE_MS);
      expect(playTime()).toBe(pausedAt);
      // and back, it goes on from where it paused
      await showShareOfDrawing(0.6, CutEdge.Top);
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(pausedAt);
      expect(playTime()).toBeLessThan(pausedAt + 1);
    });

    it('lake-sunset-drawing:MO-2 while the reader is in another window or app the drawing pauses, and when they come back it goes on from where it paused', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      setPlayTime(WELL_INTO_PLAY);
      await leaveWindow();
      await expectPaused();
      const pausedAt = playTime();
      expect(pausedAt).toBeGreaterThanOrEqual(WELL_INTO_PLAY);
      await wait(SETTLE_MS);
      expect(playTime()).toBe(pausedAt);
      await comeBackToWindow();
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(pausedAt);
      expect(playTime()).toBeLessThan(pausedAt + 1);
    });

    it('lake-sunset-drawing:MO-3 it plays over and over: every animation runs over one time round of about 28 seconds and repeats, and well past the first time round it still moves', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const all = animations();
      expect(all.length).toBeGreaterThan(0);
      for (const animation of all) {
        const {duration, iterations} = animation.effect!.getTiming();
        expect(Number(duration) / 1000).toBeCloseTo(ROUND_LENGTH, 0);
        expect(iterations).toBe(Infinity);
      }
      setPlayTime(ROUND_LENGTH * 2.5);
      await expectPlaying();
    });

    it('lake-sunset-drawing:MO-4 changing the theme while the drawing plays doesn’t stop it or start it over', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      setPlayTime(2);
      await expectPlaying();
      const before = playTime();
      await seal().click();
      await expect.poll(pageIsInk).toBe(true);
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(before);
      expect(playTime()).toBeLessThan(before + 3);
      expect(await isRunning()).toBe(true);
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderPage();
    });

    it('reduced-motion:RM-1-1 under reduced motion the drawing doesn’t move: in the window it shows its still frame, and its clock never moves on', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await wait(SETTLE_MS);
      expect(isDrawn(stillSvg())).toBe(true);
      expect(isDrawn(playingDrawing())).toBe(false);
      // The still frame carries no animation of its own, SMIL or CSS
      expect(smilIn(stillSvg())).toHaveLength(0);
      expect(stillSvg().getAnimations({subtree: true})).toHaveLength(0);
      expect(await isRunning()).toBe(false);
      expect(playTime()).toBe(0);
      await wait(SETTLE_MS);
      expect(playTime()).toBe(0);
      expect(isDrawn(stillSvg())).toBe(true);
    });
  });
});
