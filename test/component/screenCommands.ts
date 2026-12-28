/**
 * Browser commands a component test calls through `commands` from
 * `vitest/browser`, for the window itself: putting the page's zoom back
 * after the window has been resized.
 */
import type {BrowserCommand} from 'vitest/node';

/**
 * Workaround (Chromium): on the phone screen, which Chromium emulates as a
 * mobile device, resizing the window to the desktop's width and back can
 * leave the page zoomed in, 1280 / 390 times, now and then. Vitest runs a
 * project's test files one after another in the same page, so the zoom
 * stays for every file after it: the header is still drawn at the top of
 * the test's frame, but Playwright finds it outside the zoomed window and
 * can't click or point at it. This sets the zoom back to 1;
 * `Emulation.resetPageScaleFactor` leaves it zoomed in.
 */
const resetZoom: BrowserCommand<[]> = async context => {
  if (!('page' in context)) throw new Error('Needs the Playwright provider');
  const session = await context.page.context().newCDPSession(context.page);
  await session.send('Emulation.setPageScaleFactor', {pageScaleFactor: 1});
  await session.detach();
};

export const screenCommands = {resetZoom};

declare module 'vitest/browser' {
  interface BrowserCommands {
    resetZoom: () => Promise<void>;
  }
}
