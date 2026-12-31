/**
 * Drawing at a frame rate of one's own, below the screen's: a frame loop on
 * `requestAnimationFrame` asks `planFrame` at every frame of the screen whether
 * to draw this one.
 */

/** What moves on a canvas draws at most this many frames a second, however fast the screen refreshes. */
const MAX_FRAMES_PER_SECOND = 60;
export const FRAME_MS = 1000 / MAX_FRAMES_PER_SECOND;

/**
 * The frame loop's clock in a worker: the screen's frames where the worker has
 * them, else a timer at the most frames a second.
 */
export const requestFrame = (callback: (timestamp: number) => void) =>
  typeof requestAnimationFrame === 'function'
    ? requestAnimationFrame(callback)
    : self.setTimeout(() => callback(performance.now()), FRAME_MS);

export const cancelFrame = (frame: number) => {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
  else self.clearTimeout(frame);
};

/** A frame this much early still counts as on time, so a 60 Hz screen never drops one */
const FRAME_SLACK_MS = 2;

interface FramePlan {
  /** Whether this frame is drawn */
  due: boolean;
  /** The beat the next frame is timed from */
  lastFrame: number;
}

/**
 * Whether the frame at `now` is drawn, so that a loop draws at most one frame
 * every `frameMs` on a faster screen. Drawn frames keep to a steady beat, so a
 * screen a little faster still draws nearly every frame; after a pause the
 * beat starts again from `now`, with no catching up.
 */
export const planFrame = (
  now: number,
  lastFrame: number,
  frameMs: number,
): FramePlan => {
  const sinceLast = now - lastFrame;
  if (sinceLast < frameMs - FRAME_SLACK_MS) return {due: false, lastFrame};
  return {
    due: true,
    lastFrame: sinceLast < frameMs * 2 ? lastFrame + frameMs : now,
  };
};
