import {interpolate} from 'remotion';
import {FADE_FRAMES} from './constants';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0 before `startFrame`, rising to 1 over `length` frames. */
export const progress = (
  frame: number,
  startFrame: number,
  length = FADE_FRAMES,
): number =>
  interpolate(frame, [startFrame, startFrame + length], [0, 1], CLAMP);

/** Fades something in from `startFrame`, rising `rise` pixels as it comes. */
export const fadeIn = (
  frame: number,
  startFrame: number,
  rise = 0,
): {opacity: number; transform: string} => {
  const shown = progress(frame, startFrame);
  return {
    opacity: shown,
    transform: `translateY(${(1 - shown) * rise}px) scale(${0.97 + 0.03 * shown})`,
  };
};
