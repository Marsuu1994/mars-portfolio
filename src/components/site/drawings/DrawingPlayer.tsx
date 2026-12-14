'use client';

import {type ReactNode, useEffect, useRef} from 'react';
import {planFrame} from '@/components/ui/frameRate';
import {REDUCED_MOTION_QUERY} from '@/components/ui/motion';
import {useInWindowAndFocused} from '@/components/ui/useInWindowAndFocused';
import {
  DRAWING_FRAME_MS,
  LONGEST_DRAWING_STEP_MS,
  PLAY_IN_VIEW_SHARE,
} from './constants';

interface DrawingPlayerProps {
  /** A drawing whose first SVG holds SMIL animations that wait to be started */
  children: ReactNode;
}

/** The SVG that plays, the first in the player */
const playingSvgIn = (wrapper: HTMLDivElement) => wrapper.querySelector('svg')!;

/**
 * Plays a moving drawing while half of it is in the window and the window
 * has focus: it starts from its first frame the first time, loops for as long
 * as it plays, pauses when less than half is in or the reader is in another
 * window or app, and goes on from where it paused when both are back. Under
 * reduced motion it doesn't play, and the drawing shows its still frame
 * instead.
 *
 * The drawing's own clock stays held: a frame loop moves it on at 30 frames
 * a second (`DRAWING_FRAME_MS`), however fast the screen refreshes, since
 * every frame of a SMIL drawing is worked out and painted again on the
 * page's main thread.
 */
export const DrawingPlayer = ({children}: DrawingPlayerProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const shouldPlay = useInWindowAndFocused(wrapperRef, PLAY_IN_VIEW_SHARE);

  // Its clock stands still until the frame loop moves it on
  useEffect(() => {
    playingSvgIn(wrapperRef.current!).pauseAnimations();
  }, []);

  useEffect(() => {
    // Under reduced motion its still frame shows instead (asked each time, should it change)
    if (!shouldPlay || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      return;
    }
    const svg = playingSvgIn(wrapperRef.current!);
    if (!startedRef.current) {
      startedRef.current = true;
      svg.setCurrentTime(0);
      for (const animation of svg.querySelectorAll<SVGAnimationElement>(
        'animate, animateMotion, animateTransform',
      )) {
        animation.beginElement();
      }
    }

    // The loop's first frame only sets the beat; the clock moves from the next
    let drawnAt: number | null = null;
    let lastFrame = 0;
    let frame = 0;
    const tick = (timestamp: number) => {
      frame = window.requestAnimationFrame(tick);
      if (drawnAt === null) {
        drawnAt = timestamp;
        lastFrame = timestamp;
        return;
      }
      const {due, lastFrame: beat} = planFrame(
        timestamp,
        lastFrame,
        DRAWING_FRAME_MS,
      );
      lastFrame = beat;
      if (!due) return;
      // On from wherever the clock stands, by the time since the last frame,
      // never by more than a short step after a stall
      const step = Math.min(timestamp - drawnAt, LONGEST_DRAWING_STEP_MS);
      svg.setCurrentTime(svg.getCurrentTime() + step / 1000);
      drawnAt = timestamp;
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [shouldPlay]);

  return <div ref={wrapperRef}>{children}</div>;
};
