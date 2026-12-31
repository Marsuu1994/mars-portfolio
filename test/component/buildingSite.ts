/**
 * Helpers for the building site (`BuildingSite`): find it, scroll it in and
 * out of the window, and read whether it plays. They read its clock, and
 * whether its picture changes at all, never what it shows
 * (`.claude/rules/project/tests.md › Displayed objects`).
 */
import {expect} from 'vitest';
import {page} from 'vitest/browser';
import {readBuildingSiteClock} from '@/components/ui/building-site/buildingSiteHost';
import {SITE_LABEL} from '@/components/ui/building-site/constants';
import {nextFrames, scrollToInstantly} from './homePage';

/** Long enough for a building site that plays to move on several times */
const CLOCK_CHECK_MS = 200;

export const buildingSite = () => page.getByRole('button', {name: SITE_LABEL});

/** What the building site shows now: the pixels of its canvases, one drawn over the other */
export const buildingSitePicture = () => {
  const canvases = Array.from(
    buildingSite().element().querySelectorAll('canvas'),
  );
  const [{width, height}] = canvases;
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const context = copy.getContext('2d')!;
  for (const canvas of canvases) context.drawImage(canvas, 0, 0);
  return context.getImageData(0, 0, width, height).data;
};

/** How many of a picture's pixels differ from another's */
export const pixelsChanged = (
  before: Uint8ClampedArray,
  after: Uint8ClampedArray,
) => {
  let changed = 0;
  for (let i = 0; i < before.length; i += 4) {
    const isSame = [0, 1, 2, 3].every(
      channel => before[i + channel] === after[i + channel],
    );
    if (!isSame) changed++;
  }
  return changed;
};

/** Over a moment, how far the clock moves on, in seconds, and how many pixels of the picture change */
export const watchBuildingSite = async () => {
  const clock = await readBuildingSiteClock();
  const picture = buildingSitePicture();
  await new Promise(resolve => setTimeout(resolve, CLOCK_CHECK_MS));
  await nextFrames();
  return {
    clockMoved: (await readBuildingSiteClock()) - clock,
    pixels: pixelsChanged(picture, buildingSitePicture()),
  };
};

/** Wait until the building site plays: its clock moves on, and its picture with it. */
export const expectBuildingSitePlaying = () =>
  expect
    .poll(
      async () => {
        const {clockMoved, pixels} = await watchBuildingSite();
        return clockMoved > 0 && pixels > 0;
      },
      {timeout: 4000},
    )
    .toBe(true);

/** Wait until the building site stands still, then return where its clock stands. */
export const expectBuildingSitePaused = async () => {
  await expect
    .poll(watchBuildingSite, {timeout: 4000})
    .toEqual({clockMoved: 0, pixels: 0});
  return readBuildingSiteClock();
};

/** Scroll until `share` of the building site is in the window, at the window's bottom edge; 0 leaves it out, just below. */
export const showShareOfBuildingSite = async (share: number) => {
  const {top, height} = buildingSite().element().getBoundingClientRect();
  await scrollToInstantly(
    top + window.scrollY - window.innerHeight + share * height,
  );
};
