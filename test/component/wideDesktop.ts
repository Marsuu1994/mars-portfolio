/**
 * The wide desktop for a component test (test/README.md › Wide desktop): a
 * test in `component-desktop` resizes its window to 1440 px wide, or back to
 * the desktop screen, for an item that differs at that width. Every test
 * starts at its project's own screen again (`setup.ts`).
 */
import {expect} from 'vitest';
import {page} from 'vitest/browser';
import {WIDE_DESKTOP_SCREEN} from '../widths';
import {DESKTOP_SCREEN} from './viewports';

const resizeTo = async ({width, height}: {width: number; height: number}) => {
  await page.viewport(width, height);
  await expect.poll(() => window.innerWidth).toBe(width);
};

/** Resize the desktop window to the wide desktop, 1440 px wide. */
export const resizeToWideDesktop = async () => {
  if (window.innerWidth !== DESKTOP_SCREEN.viewport.width) {
    throw new Error('Only a test on the desktop screen resizes to 1440');
  }
  await resizeTo(WIDE_DESKTOP_SCREEN);
};

/** Resize the window back to the desktop screen, 1280 px wide. */
export const resizeToDesktop = () => resizeTo(DESKTOP_SCREEN.viewport);

/** Whether a test widened the window and hasn't put it back */
export const isWideDesktop = () =>
  window.innerWidth === WIDE_DESKTOP_SCREEN.width;
