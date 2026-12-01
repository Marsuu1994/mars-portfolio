// Adapted from mars-workbench@368bed5 test/component/pointerCommands.ts.
/**
 * Browser commands a component test calls through `commands` from
 * `vitest/browser`, for what `userEvent` can't do: hold the mouse button
 * down on an element, so a test can read how it looks while it is pressed
 * (`:active`), then let go; and swipe sideways across one, with a finger or
 * on a trackpad.
 */
import type {BrowserCommand} from 'vitest/node';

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

/** Lets go of the mouse button that holdPointer pressed. */
const releasePointer: BrowserCommand<[]> = async context => {
  if (!('page' in context)) throw new Error('Needs the Playwright provider');
  await context.page.mouse.up();
};

/** How many moves a finger's swipe is made of, and the wait between two, in ms */
const TOUCH_MOVES = 12;
const TOUCH_MOVE_GAP_MS = 16;

/**
 * Swipes sideways across the element `selector` matches, from its centre, as
 * a reader does: with a finger on a touch screen, or two fingers on a
 * trackpad (the wheel) on a desktop. A positive `distance` moves the finger
 * to the left, which brings in what is on the right. It returns once the
 * finger has lifted; the page may still be settling.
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
  if (source === 'mouse') {
    await session.send('Input.synthesizeScrollGesture', {
      x: startX,
      y: startY,
      // The protocol counts a move of the content to the right as positive
      xDistance: -distance,
      gestureSourceType: 'mouse',
    });
  } else {
    // Chromium's synthesized touch scroll doesn't move a sideways scroller,
    // so the finger is moved by hand: down, a few moves, up.
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{x: startX, y: startY}],
    });
    for (let move = 1; move <= TOUCH_MOVES; move++) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{x: startX - (distance * move) / TOUCH_MOVES, y: startY}],
      });
      await context.page.waitForTimeout(TOUCH_MOVE_GAP_MS);
    }
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
  }
  await session.detach();
};

export const pointerCommands = {holdPointer, releasePointer, swipeSideways};

declare module 'vitest/browser' {
  interface BrowserCommands {
    holdPointer: (selector: string) => Promise<void>;
    releasePointer: () => Promise<void>;
    swipeSideways: (
      selector: string,
      distance: number,
      source: 'touch' | 'mouse',
    ) => Promise<void>;
  }
}
