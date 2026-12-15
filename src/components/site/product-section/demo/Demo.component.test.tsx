// Spec: design/specs/product-section.md
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {commands, page} from 'vitest/browser';
import {cleanup, render} from 'vitest-browser-react';
import {
  DemoVersion,
  PRODUCT_DEMO,
  type ProductDemo,
} from '@/content/productSection';
import {
  comeBackToWindow,
  expectMotion,
  isPhone,
  leaveWindow,
  motionsOn,
  nextFrames,
  renderHomePage,
  scrollToInstantly,
  seal,
} from '../../../../../test/component/homePage';
import {centreOffset, wait} from '../../../../../test/component/productSection';
import {
  CutEdge,
  demoButton,
  demoFigure,
  demoFrame,
  demoPoster,
  demoVideo,
  expectPaused,
  expectPlaying,
  playToEnd,
  playedInOneStretchFromStart,
  posterPath,
  posterShows,
  shareInWindow,
  showShareOfDemo,
  versionFiles,
  videoPath,
  videoShows,
} from '../../../../../test/component/demoVideo';
import {
  DESKTOP_SCREEN,
  PHONE_SCREEN,
} from '../../../../../test/component/viewports';
import {Demo} from './Demo';

/** Long enough for a video that was going to start to have started */
const SETTLE_MS = 600;

const boxOf = (element: Element) => element.getBoundingClientRect();

/** The Play or the Replay button sits in the middle of the video. */
const expectInMiddle = (button: Element) => {
  const {sideways, upAndDown} = centreOffset(button, demoVideo());
  expect(sideways).toBeLessThan(1.5);
  expect(upAndDown).toBeLessThan(1.5);
};

/** How the demo looks, as the browser draws it: what could change with the theme */
const demoLook = () => {
  const {backgroundColor: frameColour} = getComputedStyle(demoFrame());
  const {opacity: videoOpacity, filter: videoFilter} =
    getComputedStyle(demoVideo());
  const {opacity: posterOpacity, filter: posterFilter} =
    getComputedStyle(demoPoster());
  const {backgroundColor: replayColour, color: replayWordColour} =
    getComputedStyle(demoButton('Replay').element());
  return {
    frameColour,
    videoOpacity,
    videoFilter,
    poster: posterPath(),
    posterOpacity,
    posterFilter,
    replayColour,
    replayWordColour,
  };
};

describe('the demo video', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('product-section:DEMO-1 product-section:DEMO-1-1 product-section:DEMO-1-2 product-section:DEMO-2 product-section:DEMO-3 product-section:DEMO-4 product-section:DEMO-5 product-section:DEMO-6 product-section:MO-5 product-section:A9 product-section:A10 scrolled in, out, back and to its end, the demo video shows its version across the section, silent and without controls, its poster first; it plays from the start, pauses and goes on with the window, plays once, and its Replay fades in over about 0.2 s and plays it again', async () => {
      const video = demoVideo();
      const {video: file, poster} = versionFiles();

      // DEMO-1: the version this width shows, as wide as the section's content
      expect(videoPath()).toBe(file);
      await expect.poll(() => video.videoWidth).toBeGreaterThan(0);
      const content = demoFigure().parentElement!;
      const {paddingLeft, paddingRight} = getComputedStyle(content);
      const contentWidth =
        content.clientWidth -
        parseFloat(paddingLeft) -
        parseFloat(paddingRight);
      const {width, height} = boxOf(video);
      expect(Math.abs(width - contentWidth)).toBeLessThan(1);
      if (isPhone()) {
        expect(video.videoHeight).toBeGreaterThan(video.videoWidth);
        expect(height).toBeGreaterThan(width);
      } else {
        expect(video.videoWidth).toBeGreaterThan(video.videoHeight);
        expect(width).toBeGreaterThan(height);
      }
      // It fills its frame, cut nowhere
      const frame = boxOf(demoFrame());
      expect(Math.abs(frame.width - width)).toBeLessThan(1);
      expect(Math.abs(frame.height - height)).toBeLessThan(1);
      expect(height / width).toBeCloseTo(
        video.videoHeight / video.videoWidth,
        2,
      );

      // DEMO-2: no sound, no controls, inside the page
      expect(video.muted).toBe(true);
      expect(video.controls).toBe(false);
      expect(video.playsInline).toBe(true);

      // DEMO-3: less than half in the window, it shows its poster
      await showShareOfDemo(0.3, CutEdge.Bottom);
      expect(shareInWindow()).toBeLessThan(0.5);
      await wait(SETTLE_MS);
      await expect.poll(posterShows).toBe(true);
      expect(posterPath()).toBe(poster);
      expect(video.paused).toBe(true);
      expect(video.currentTime).toBe(0);

      // DEMO-4 A9: half in the window, it plays from the beginning
      await showShareOfDemo(0.6, CutEdge.Bottom);
      await expectPlaying();
      expect(playedInOneStretchFromStart()).toBe(true);
      // It shows once the page has drawn it started, which can come after it plays
      await expect.poll(videoShows).toBe(true);
      // DEMO-2: still silent, in its place, never full screen
      expect(document.fullscreenElement).toBeNull();
      expect(document.pictureInPictureElement).toBeNull();
      expect(video.muted).toBe(true);
      expect(video.controls).toBe(false);
      expect(boxOf(video).width).toBe(width);
      expect(boxOf(video).height).toBe(height);

      // DEMO-5 A9: scrolled on until less than half is in, it pauses
      await showShareOfDemo(0.3, CutEdge.Top);
      await expectPaused();
      const pausedAt = video.currentTime;
      await wait(SETTLE_MS);
      expect(video.currentTime).toBe(pausedAt);
      expect(videoShows()).toBe(true);
      // and scrolled back, it goes on from where it paused
      await showShareOfDemo(0.6, CutEdge.Top);
      await expectPlaying();
      expect(video.currentTime).toBeGreaterThan(pausedAt);
      expect(playedInOneStretchFromStart()).toBe(true);

      // DEMO-6 MO-5: it plays once, then Replay fades in, in its middle
      expect(video.loop).toBe(false);
      const caption = demoFigure().querySelector('figcaption')!;
      const captionBefore = boxOf(caption);
      await playToEnd();
      const replay = demoButton('Replay');
      await expect.element(replay).toBeVisible();
      await expectMotion(() => replay.element(), {
        name: 'fade-in',
        duration: 200,
      });
      expectInMiddle(replay.element());
      // It stays on its last picture, and doesn't go round again
      await wait(SETTLE_MS);
      expect(video.ended).toBe(true);
      expect(video.paused).toBe(true);
      expect(video.currentTime).toBeCloseTo(video.duration, 1);
      expect(videoShows()).toBe(true);
      // Nothing around it moved
      expect(boxOf(caption)).toEqual(captionBefore);

      // A10: Replay plays it again from the start, and shows again at its end
      await replay.click();
      await expect.element(replay).not.toBeInTheDocument();
      await expect.poll(() => video.paused).toBe(false);
      expect(video.currentTime).toBeLessThan(1);
      await expectPlaying();
      await playToEnd();
      await expect.element(demoButton('Replay')).toBeVisible();
    });

    it('product-section:DEMO-11 while the reader is in another window or app the demo video pauses, and when they come back it goes on from where it paused', async () => {
      const video = demoVideo();
      await showShareOfDemo(1, CutEdge.Bottom);
      await expectPlaying();
      await leaveWindow();
      await expectPaused();
      const pausedAt = video.currentTime;
      await wait(SETTLE_MS);
      expect(video.currentTime).toBe(pausedAt);
      await comeBackToWindow();
      await expectPlaying();
      expect(video.currentTime).toBeGreaterThan(pausedAt);
      expect(playedInOneStretchFromStart()).toBe(true);
    });

    it('product-section:DEMO-9 changing the theme leaves the demo video as it is: it keeps playing, and looks the same in both themes', async () => {
      const video = demoVideo();
      await showShareOfDemo(1, CutEdge.Bottom);
      await expectPlaying();

      await seal().click();
      await wait(SETTLE_MS);
      expect(video.paused).toBe(false);
      await expectPlaying();
      expect(playedInOneStretchFromStart()).toBe(true);

      await playToEnd();
      await expect.element(demoButton('Replay')).toBeVisible();
      await wait(SETTLE_MS);
      const inInk = demoLook();
      await seal().click();
      await wait(SETTLE_MS);
      expect(demoLook()).toEqual(inInk);
      // It hasn't started again
      expect(video.ended).toBe(true);
    });

    describe('when the window changes layout', () => {
      afterEach(async () => {
        const {
          viewport: {width, height},
        } = isPhone() ? DESKTOP_SCREEN : PHONE_SCREEN;
        // Back to the screen the project started on
        if (window.innerWidth !== width) await page.viewport(width, height);
      });

      it('product-section:DEMO-10 the other version takes the demo video place and starts over: its poster shows until half of it is in the window, then it plays from the beginning', async () => {
        await showShareOfDemo(1, CutEdge.Bottom);
        await expectPlaying();
        // Back up to the top of the page, where less than half of it is in the window
        await scrollToInstantly(0);
        await expectPaused();
        const startedOnPhone = isPhone();
        const {
          viewport: {width, height},
        } = startedOnPhone ? DESKTOP_SCREEN : PHONE_SCREEN;
        await page.viewport(width, height);
        await expect.poll(isPhone).toBe(!startedOnPhone);

        // The files of the version the new width shows
        const {video: otherVideo, poster: otherPoster} = versionFiles();
        await expect.poll(videoPath).toBe(otherVideo);
        await wait(SETTLE_MS);
        expect(shareInWindow()).toBeLessThan(0.5);
        await expect.poll(posterShows).toBe(true);
        expect(posterPath()).toBe(otherPoster);
        expect(demoVideo().paused).toBe(true);
        expect(demoVideo().currentTime).toBe(0);

        await showShareOfDemo(0.6, CutEdge.Bottom);
        await expectPlaying();
        expect(playedInOneStretchFromStart()).toBe(true);
      });
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    it('product-section:DEMO-7 product-section:A11 product-section:DEMO-5-1 product-section:MO-5-1 the demo video does not start by itself: its poster shows with the Play button in its middle until Play is pressed; then it plays from the start, pauses and goes on with the window, and at its end Replay shows at once', async () => {
      const video = demoVideo();
      await showShareOfDemo(1, CutEdge.Bottom);
      await wait(SETTLE_MS);
      expect(video.paused).toBe(true);
      expect(video.currentTime).toBe(0);
      await expect.poll(posterShows).toBe(true);
      const play = demoButton('Play');
      await expect.element(play).toBeVisible();
      expectInMiddle(play.element());

      await play.click();
      await expect.element(play).not.toBeInTheDocument();
      await expectPlaying();
      expect(playedInOneStretchFromStart()).toBe(true);

      await showShareOfDemo(0.3, CutEdge.Top);
      await expectPaused();
      const pausedAt = video.currentTime;
      await showShareOfDemo(0.6, CutEdge.Top);
      await expectPlaying();
      expect(video.currentTime).toBeGreaterThan(pausedAt);
      expect(playedInOneStretchFromStart()).toBe(true);

      await playToEnd();
      const replay = demoButton('Replay');
      await expect.element(replay).toBeVisible();
      await nextFrames(2);
      expect(motionsOn(replay.element())).toEqual([]);
      expect(getComputedStyle(replay.element()).opacity).toBe('1');
    });
  });

  describe('when it cannot be loaded', () => {
    /** The demo with files that aren't there */
    const MISSING: ProductDemo = {
      ...PRODUCT_DEMO,
      videos: {
        [DemoVersion.Desktop]: {
          ...PRODUCT_DEMO.videos[DemoVersion.Desktop],
          video: '/no-such-demo-desktop.mp4',
        },
        [DemoVersion.Mobile]: {
          ...PRODUCT_DEMO.videos[DemoVersion.Mobile],
          video: '/no-such-demo-mobile.mp4',
        },
      },
    };

    it('product-section:DEMO-8 the demo video keeps showing its poster, with no button, with motion allowed and under reduced motion', async () => {
      for (const reducedMotion of ['no-preference', 'reduce'] as const) {
        await commands.emulateMedia({reducedMotion});
        await render(<Demo demo={MISSING} />);
        expect(shareInWindow()).toBeGreaterThan(0.5);
        await expect.poll(() => demoVideo().error).not.toBeNull();
        await wait(SETTLE_MS);
        expect(posterShows(), reducedMotion).toBe(true);
        expect(posterPath()).toBe(versionFiles().poster);
        expect(page.getByRole('button').elements(), reducedMotion).toEqual([]);
        await cleanup();
      }
    });
  });

  describe('when the browser will not let it start by itself', () => {
    beforeEach(async () => {
      // As on a phone saving its battery, which blocks videos that start themselves
      const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
      play.mockRejectedValue(
        new DOMException('Needs a press', 'NotAllowedError'),
      );
      await renderHomePage();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('the poster shows with the Play button, and pressing it plays the video', async () => {
      await showShareOfDemo(1, CutEdge.Bottom);
      const play = demoButton('Play');
      await expect.element(play).toBeVisible();
      await expect.poll(posterShows).toBe(true);

      vi.restoreAllMocks();
      await play.click();
      await expect.element(play).not.toBeInTheDocument();
      await expectPlaying();
    });
  });
});
