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
  expectMotion,
  isPhone,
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

    it('DEMO-1 the demo video is as wide as the section content: the desktop version, wider than tall, on desktop; the mobile version, taller than wide, on a phone', async () => {
      const video = demoVideo();
      const {video: file} = versionFiles();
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
      // The video fills its frame, cut nowhere
      const frame = boxOf(demoFrame());
      expect(Math.abs(frame.width - width)).toBeLessThan(1);
      expect(Math.abs(frame.height - height)).toBeLessThan(1);
      expect(height / width).toBeCloseTo(
        video.videoHeight / video.videoWidth,
        2,
      );
    });

    it('DEMO-2 the demo video has no sound and no controls of its own, and plays inside the page, never full screen', async () => {
      const video = demoVideo();
      expect(video.muted).toBe(true);
      expect(video.controls).toBe(false);
      expect(video.playsInline).toBe(true);
      const before = boxOf(video);
      await showShareOfDemo(1, CutEdge.Bottom);
      await expectPlaying();
      expect(document.fullscreenElement).toBeNull();
      expect(document.pictureInPictureElement).toBeNull();
      expect(video.muted).toBe(true);
      expect(video.controls).toBe(false);
      const after = boxOf(video);
      expect(after.width).toBe(before.width);
      expect(after.height).toBe(before.height);
    });

    it('DEMO-3 DEMO-4 A9 until the demo video starts it shows its poster; the first time half of it is in the window it starts playing from the beginning', async () => {
      const video = demoVideo();
      const {poster} = versionFiles();
      await showShareOfDemo(0.3, CutEdge.Bottom);
      expect(shareInWindow()).toBeLessThan(0.5);
      await wait(SETTLE_MS);
      await expect.poll(posterShows).toBe(true);
      expect(posterPath()).toBe(poster);
      expect(video.paused).toBe(true);
      expect(video.currentTime).toBe(0);

      await showShareOfDemo(0.6, CutEdge.Bottom);
      await expectPlaying();
      expect(playedInOneStretchFromStart()).toBe(true);
      expect(videoShows()).toBe(true);
    });

    it('DEMO-5 A9 while the demo video plays it pauses when less than half of it is in the window, and goes on from where it paused when half is back', async () => {
      const video = demoVideo();
      await showShareOfDemo(1, CutEdge.Bottom);
      await expectPlaying();

      // Scrolling on down until less than half is in the window
      await showShareOfDemo(0.3, CutEdge.Top);
      await expectPaused();
      const pausedAt = video.currentTime;
      await wait(SETTLE_MS);
      expect(video.currentTime).toBe(pausedAt);
      expect(videoShows()).toBe(true);

      await showShareOfDemo(0.6, CutEdge.Top);
      await expectPlaying();
      expect(video.currentTime).toBeGreaterThan(pausedAt);
      expect(playedInOneStretchFromStart()).toBe(true);
    });

    it('DEMO-6 MO-5 A10 the demo video plays once: at its end it stays on its last picture, and the Replay button fades in over about 0.2 s in its middle, over it, so nothing moves; Replay plays it again from the start', async () => {
      const video = demoVideo();
      await showShareOfDemo(1, CutEdge.Bottom);
      await expectPlaying();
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

      await replay.click();
      await expect.element(replay).not.toBeInTheDocument();
      await expect.poll(() => video.paused).toBe(false);
      expect(video.currentTime).toBeLessThan(1);
      await expectPlaying();

      await playToEnd();
      await expect.element(demoButton('Replay')).toBeVisible();
    });

    it('DEMO-9 changing the theme leaves the demo video as it is: it keeps playing, and looks the same in both themes', async () => {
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

      it('DEMO-10 the other version takes the demo video place and starts over: its poster shows until half of it is in the window, then it plays from the beginning', async () => {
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

    it('DEMO-7 A11 DEMO-5 MO-5 the demo video does not start by itself: its poster shows with the Play button in its middle until Play is pressed; then it plays from the start, pauses and goes on with the window, and at its end Replay shows at once', async () => {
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

    it('DEMO-8 the demo video keeps showing its poster, with no button, with motion allowed and under reduced motion', async () => {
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
      expect(posterShows()).toBe(true);

      vi.restoreAllMocks();
      await play.click();
      await expect.element(play).not.toBeInTheDocument();
      await expectPlaying();
    });
  });
});
