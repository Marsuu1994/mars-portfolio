/**
 * Helpers for the product section's demo video in the component tests: find
 * its parts, move it in and out of the window, and read what it shows and
 * how far it has played.
 */
import {expect} from 'vitest';
import {page} from 'vitest/browser';
import {
  DemoVersion,
  type DemoVideoFiles,
  PRODUCT_DEMO,
} from '@/content/productSection';
import {isPhone, isShown, nextFrames, scrollToInstantly} from './homePage';

/** The demo video: the one video on the page */
export const demoVideo = () =>
  document.querySelector('video') as HTMLVideoElement;

/** The frame the video fills, with the poster under it */
export const demoFrame = () => demoVideo().parentElement as HTMLElement;

/** The poster: the picture under the video, which shows until it starts */
export const demoPoster = () =>
  demoFrame().querySelector('img') as HTMLImageElement;

/** The demo video with its caption */
export const demoFigure = () => demoFrame().closest('figure') as HTMLElement;

/** The Play or the Replay button, by what it reads */
export const demoButton = (name: 'Play' | 'Replay') =>
  page.getByRole('button', {name, exact: true});

/** The files of the version this width shows (spec DEMO-1) */
export const versionFiles = (): DemoVideoFiles =>
  PRODUCT_DEMO.videos[isPhone() ? DemoVersion.Mobile : DemoVersion.Desktop];

/** The path of a file the page loaded */
const pathOf = (url: string) => new URL(url).pathname;

/** The path of the video file playing, and of the poster showing */
export const videoPath = () => pathOf(demoVideo().currentSrc);
export const posterPath = () => pathOf(demoPoster().currentSrc);

/**
 * Whether the poster shows: it is loaded and drawn, and the video over it is
 * see-through.
 */
export const posterShows = () => {
  const poster = demoPoster();
  return (
    poster.complete &&
    poster.naturalWidth > 0 &&
    isShown(poster) &&
    getComputedStyle(demoVideo()).opacity === '0'
  );
};

/** Whether the video can be seen over the poster */
export const videoShows = () => getComputedStyle(demoVideo()).opacity === '1';

/** Which edge of the window cuts the demo video off when part of it is out */
export enum CutEdge {
  Top = 'top',
  Bottom = 'bottom',
}

/**
 * Scroll the window so that `share` of the demo video is in it, the rest cut
 * off by the window's bottom edge (scrolling down to it) or its top edge
 * (scrolling on past it).
 */
export const showShareOfDemo = async (share: number, edge: CutEdge) => {
  await nextFrames(3);
  const {top, height} = demoVideo().getBoundingClientRect();
  const videoTop = top + window.scrollY;
  switch (edge) {
    case CutEdge.Bottom:
      await scrollToInstantly(videoTop - window.innerHeight + share * height);
      break;
    case CutEdge.Top:
      await scrollToInstantly(videoTop + (1 - share) * height);
      break;
    default: {
      const unhandled: never = edge;
      throw new Error(`Unknown edge: ${String(unhandled)}`);
    }
  }
};

/** How much of the demo video is in the window, from 0 to 1 */
export const shareInWindow = () => {
  const {top, bottom, height} = demoVideo().getBoundingClientRect();
  return (
    Math.max(0, Math.min(bottom, window.innerHeight) - Math.max(top, 0)) /
    height
  );
};

/** Wait until the demo video is playing and has moved on from where it was. */
export const expectPlaying = async () => {
  const video = demoVideo();
  const from = video.currentTime;
  await expect
    .poll(() => !video.paused && video.currentTime > from, {timeout: 5000})
    .toBe(true);
};

/** Wait until the demo video is paused. */
export const expectPaused = () =>
  expect.poll(() => demoVideo().paused, {timeout: 3000}).toBe(true);

/**
 * Whether the video has played one unbroken stretch, from its start: it
 * started at the beginning, and every time it went on, it went on from where
 * it had paused.
 */
export const playedInOneStretchFromStart = () => {
  const {played} = demoVideo();
  return played.length === 1 && played.start(0) < 0.05;
};

/** Jump the demo video to just before its end, and wait for it to end. */
export const playToEnd = async () => {
  const video = demoVideo();
  video.currentTime = video.duration - 0.2;
  await expect.poll(() => video.ended, {timeout: 5000}).toBe(true);
};
