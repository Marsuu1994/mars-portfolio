// Spec: design/specs/drawings/spec-bound-autonomy-drawing.md
// Spec: design/specs/product-section.md
// Spec: design/specs/common/reduced-motion.md
//
// The drawing is tested for how it plays only, never for what it shows
// (`.claude/rules/project/tests.md › Displayed objects`).
import {beforeEach, describe, expect, it} from 'vitest';
import {commands} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {CutEdge} from '../../../../../test/component/demoVideo';
import {boxParts} from '../../../../../test/component/displayBox';
import {
  comeBackToWindow,
  leaveWindow,
  pageIsInk,
  renderHomePage,
  seal,
  sectionOf,
} from '../../../../../test/component/homePage';
import {
  SETTLE_MS,
  isDrawn,
  movingDrawing,
  smilIn,
} from '../../../../../test/component/movingDrawing';
import {wait} from '../../../../../test/component/productSection';

const [, WORKBENCH] = SECTIONS;

/** The card whose case the drawing is */
const ENGINEERING = 'Engineering';
/** About how long one time round lasts, in seconds (MO-2) */
const ROUND_LENGTH = 14;

const {
  playingDrawing,
  howItMoves,
  stillSvg,
  playTime,
  setPlayTime,
  isRunning,
  animations,
  showShareOfDrawing,
  shareInWindow,
  expectPlaying,
  expectPaused,
} = movingDrawing(() => boxParts(ENGINEERING)[1]);

describe('the Spec-Bound Autonomy drawing', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('spec-bound-autonomy-drawing:MO-1 spec-bound-autonomy-drawing:MO-1-1 spec-bound-autonomy-drawing:A1 out of the window the drawing waits on its beginning; half in the window it starts from there; less than half in the window pauses it, and it goes on from where it paused when back', async () => {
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

      // MO-1-1: scrolled on until less than half is in, it pauses
      await showShareOfDrawing(0.3, CutEdge.Top);
      await expectPaused();
      const pausedAt = playTime();
      await wait(SETTLE_MS);
      expect(playTime()).toBe(pausedAt);
      // and back, it goes on from where it paused
      await showShareOfDrawing(0.6, CutEdge.Top);
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(pausedAt);
      expect(playTime()).toBeLessThan(pausedAt + 1);
    });

    it('spec-bound-autonomy-drawing:MO-5 while the reader is in another window or app the drawing pauses, and when they come back it goes on from where it paused', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      await leaveWindow();
      await expectPaused();
      const pausedAt = playTime();
      await wait(SETTLE_MS);
      expect(playTime()).toBe(pausedAt);
      await comeBackToWindow();
      await expectPlaying();
      expect(playTime()).toBeGreaterThan(pausedAt);
      expect(playTime()).toBeLessThan(pausedAt + 1);
    });

    it('spec-bound-autonomy-drawing:MO-6 it moves at the screen’s own rate however busy the page is: while it plays, every motion is a running Web Animation of transform or opacity on an HTML element, which the compositor plays alone; it holds no SMIL, and its player runs no frame loop', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const {motions, smil, playerFrameRequests} = await howItMoves();
      expect(motions.length).toBeGreaterThan(0);
      for (const {onHtmlElement, properties, playState} of motions) {
        expect(onHtmlElement).toBe(true);
        expect(
          properties.every(
            property => property === 'transform' || property === 'opacity',
          ),
        ).toBe(true);
        expect(playState).toBe('running');
      }
      expect(smil).toBe(0);
      expect(playerFrameRequests).toBe(0);
    });

    it('spec-bound-autonomy-drawing:MO-2 it plays over and over: every animation runs over one time round of about 14 seconds and repeats, and well past the first time round it still moves', async () => {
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

    it('spec-bound-autonomy-drawing:MO-3 changing the theme while the drawing plays doesn’t stop it or start it over', async () => {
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

    it('product-section:CARD-7 no other drawing in the section moves', async () => {
      await showShareOfDrawing(1, CutEdge.Bottom);
      await expectPlaying();
      const section = sectionOf(WORKBENCH);
      const moving = Array.from(
        section.querySelectorAll('[role="img"]'),
      ).filter(
        drawing =>
          smilIn(drawing).length > 0 ||
          drawing.getAnimations({subtree: true}).length > 0,
      );
      expect(moving).toEqual([playingDrawing()]);
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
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
