/**
 * Resize a component test's window, as a test does to cross to another
 * screen: from the desktop to the wide desktop, or from one of the two
 * screens to the other.
 */
import {expect} from 'vitest';
import {commands, page} from 'vitest/browser';

/** How far the page Vitest runs the tests in is zoomed in */
const pageZoom = () => window.parent.visualViewport?.scale ?? 1;

/**
 * Resize the window to `width` by `height`, wait until the page has its new
 * width, and put back the page's zoom, which narrowing the phone screen's
 * window can leave zoomed in (`resetZoom`).
 */
export const resizeWindow = async ({
  width,
  height,
}: {
  width: number;
  height: number;
}) => {
  await page.viewport(width, height);
  await expect.poll(() => window.innerWidth).toBe(width);
  // The zoom comes with the frames that draw the new width
  await new Promise(resolve => requestAnimationFrame(resolve));
  await new Promise(resolve => requestAnimationFrame(resolve));
  if (pageZoom() !== 1) await commands.resetZoom();
  await expect.poll(pageZoom).toBe(1);
};
