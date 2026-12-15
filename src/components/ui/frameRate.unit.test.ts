import {describe, expect, it} from 'vitest';
import {planFrame} from './frameRate';

/** How long a frame lasts at 60 and at 30 frames a second */
const SIXTY_MS = 1000 / 60;
const THIRTY_MS = 1000 / 30;

/**
 * How many frames a loop at one frame every `frameMs` draws in a second on a
 * screen refreshing `hertz` times a second, each frame `jitter` milliseconds
 * early or late, by turns.
 */
const framesDrawnInASecond = (
  frameMs: number,
  hertz: number,
  jitter: number,
) => {
  let lastFrame = Number.NEGATIVE_INFINITY;
  let drawn = 0;
  for (let index = 0; index < hertz; index++) {
    const now = (index * 1000) / hertz + (index % 2 === 0 ? jitter : -jitter);
    const {due, lastFrame: beat} = planFrame(now, lastFrame, frameMs);
    lastFrame = beat;
    if (due) drawn++;
  }
  return drawn;
};

describe('planFrame', () => {
  it('draws at most 60 frames a second however fast the screen refreshes, and every frame of a 60 Hz screen', () => {
    expect(framesDrawnInASecond(SIXTY_MS, 60, 0.5)).toBe(60);
    expect(framesDrawnInASecond(SIXTY_MS, 120, 0.5)).toBe(60);
    for (const hertz of [75, 90, 144, 165]) {
      expect(framesDrawnInASecond(SIXTY_MS, hertz, 0.5)).toBeGreaterThanOrEqual(
        59,
      );
      expect(framesDrawnInASecond(SIXTY_MS, hertz, 0.5)).toBeLessThanOrEqual(
        61,
      );
    }
  });

  it('draws 30 frames a second on a 60 Hz screen, every other one, and no more on a faster screen', () => {
    expect(framesDrawnInASecond(THIRTY_MS, 60, 0.5)).toBe(30);
    expect(framesDrawnInASecond(THIRTY_MS, 120, 0.5)).toBe(30);
    for (const hertz of [75, 90, 144, 165]) {
      expect(
        framesDrawnInASecond(THIRTY_MS, hertz, 0.5),
      ).toBeGreaterThanOrEqual(29);
      expect(framesDrawnInASecond(THIRTY_MS, hertz, 0.5)).toBeLessThanOrEqual(
        31,
      );
    }
  });

  it('after a pause, draws the next frame at once and keeps to its rate from there, without catching up', () => {
    const {lastFrame} = planFrame(1000, 1000 - SIXTY_MS, SIXTY_MS);
    const {due, lastFrame: beat} = planFrame(5000, lastFrame, SIXTY_MS);
    expect(due).toBe(true);
    // A 120 Hz screen's next frame comes too soon
    expect(planFrame(5000 + 1000 / 120, beat, SIXTY_MS).due).toBe(false);
    expect(planFrame(5000 + 2000 / 120, beat, SIXTY_MS).due).toBe(true);
  });
});
