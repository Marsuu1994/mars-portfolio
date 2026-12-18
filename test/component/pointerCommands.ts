// Adapted from mars-workbench@368bed5 test/component/pointerCommands.ts.
/**
 * Browser commands a component test calls through `commands` from
 * `vitest/browser`, for what `userEvent` can't do: hold the mouse button
 * down on an element, so a test can read how it looks while it is pressed
 * (`:active`), then let go; swipe sideways across one, with a finger or on a
 * trackpad; and rest the pointer in a corner, away from what a test points at.
 */
import type {BrowserCommand} from 'vitest/node';
import {swipeWithFinger} from '../fingerSwipe';

/** Presses the mouse button down at the centre of the element `selector`
    matches inside the test's frame, and keeps it down. */
const holdPointer: BrowserCommand<[selector: string]> = async (
  context,
  selector,
) => {
  if (!('iframe' in context)) throw new Error('Needs the Playwright provider');
  const box = await context.iframe.locator(selector).boundingBox();
  if (!box) throw new Error(`Nothing to press at ${selector}`);
  await context.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await context.page.mouse.down();
};

/**
 * Moves the mouse to the window's top-left corner. The mouse stays where the
 * last test left it, and a part a new test renders under it would start out
 * pointed at.
 */
const restPointer: BrowserCommand<[]> = async context => {
  if (!('page' in context)) throw new Error('Needs the Playwright provider');
  await context.page.mouse.move(0, 0);
};

/** Lets go of the mouse button that holdPointer pressed. */
const releasePointer: BrowserCommand<[]> = async context => {
  if (!('page' in context)) throw new Error('Needs the Playwright provider');
  await context.page.mouse.up();
};

/**
 * Swipes sideways across the element `selector` matches, from its centre, as
 * a reader does: with a finger on a touch screen, or two fingers on a
 * trackpad (the wheel) on a desktop. A positive `distance` moves the finger
 * to the left, which brings in what is on the right. It returns once the
 * swipe has been made; the page may still be settling.
 */
const swipeSideways: BrowserCommand<
  [selector: string, distance: number, source: 'touch' | 'mouse']
> = async (context, selector, distance, source) => {
  if (!('iframe' in context)) throw new Error('Needs the Playwright provider');
  const box = await context.iframe.locator(selector).boundingBox();
  if (!box) throw new Error(`Nothing to swipe at ${selector}`);
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  const session = await context.page.context().newCDPSession(context.page);
  if (source === 'touch') {
    await swipeWithFinger(session, startX, startY, distance);
  } else {
    await session.send('Input.synthesizeScrollGesture', {
      x: startX,
      y: startY,
      // The protocol counts a move of the content to the right as positive
      xDistance: -distance,
      gestureSourceType: 'mouse',
    });
  }
  await session.detach();
};

export const pointerCommands = {
  holdPointer,
  releasePointer,
  restPointer,
  swipeSideways,
};

declare module 'vitest/browser' {
  interface BrowserCommands {
    holdPointer: (selector: string) => Promise<void>;
    releasePointer: () => Promise<void>;
    restPointer: () => Promise<void>;
    swipeSideways: (
      selector: string,
      distance: number,
      source: 'touch' | 'mouse',
    ) => Promise<void>;
  }
}
