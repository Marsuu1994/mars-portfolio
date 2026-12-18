/**
 * A finger's sideways swipe on a touch screen, sent over the browser's
 * debugging protocol. The component tests' swipe command and the e2e
 * journey both use it.
 */
import type {CDPSession} from '@playwright/test';

/** How many moves the swipe is made of, and the wait between two, in ms */
const TOUCH_MOVES = 12;
const TOUCH_MOVE_GAP_MS = 16;
/**
 * How long the finger rests where it stopped before it lifts, so the swipe
 * ends with no fling. Lifted straight after its last move, the speed Chromium
 * reads at the lift depends on whether the page is drawing frames at the
 * time, such as for a drawing that moves elsewhere on it, and a short swipe
 * could fling on to the next case or not
 */
const TOUCH_REST_MS = 150;

/**
 * Workaround (Chromium): its own synthesized touch scroll
 * (`Input.synthesizeScrollGesture` with a touch source) doesn't move a
 * sideways scroller at all, so the finger is moved by hand: down, a few
 * moves, a rest, up.
 *
 * Puts a finger down at `startX`, `startY`, moves it `distance` pixels to
 * the left (to the right when negative), rests it there, and lifts it. It
 * returns once the finger has lifted; the page may still be settling.
 */
export const swipeWithFinger = async (
  session: CDPSession,
  startX: number,
  startY: number,
  distance: number,
) => {
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{x: startX, y: startY}],
  });
  for (let move = 1; move <= TOUCH_MOVES; move++) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{x: startX - (distance * move) / TOUCH_MOVES, y: startY}],
    });
    await new Promise(resolve => {
      setTimeout(resolve, TOUCH_MOVE_GAP_MS);
    });
  }
  await new Promise(resolve => {
    setTimeout(resolve, TOUCH_REST_MS);
  });
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });
};
