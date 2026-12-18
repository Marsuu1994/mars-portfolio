'use client';

import {type ReactNode, useEffect, useRef} from 'react';
import {REDUCED_MOTION_QUERY} from '@/components/ui/motion';
import {useInWindowAndFocused} from '@/components/ui/useInWindowAndFocused';
import type {MotionData} from './common/movingBox';
import {MOTION_DATA_ATTRIBUTE, PLAY_IN_VIEW_SHARE} from './constants';

interface DrawingPlayerProps {
  /** A drawing whose moving parts carry their motions as data (`MovingPart`) */
  children: ReactNode;
}

/**
 * Plays a moving drawing while half of it is in the window and the window
 * has focus: it starts from its beginning the first time, loops for as long
 * as it plays, pauses when less than half is in or the reader is in another
 * window or app, and goes on from where it paused when both are back. Under
 * reduced motion it doesn't play, and the drawing shows its still frame
 * instead.
 *
 * Each moving part's motions become Web Animations on `transform` and
 * `opacity`, all of one length and started together, so they stay in step.
 * The browser's compositor plays them at the screen's own rate; the player
 * only starts and pauses them, and runs no frame loop of its own.
 */
export const DrawingPlayer = ({children}: DrawingPlayerProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const animationsRef = useRef<Animation[]>([]);
  const shouldPlay = useInWindowAndFocused(wrapperRef, PLAY_IN_VIEW_SHARE);

  // Every motion, held on the drawing's beginning until it plays
  useEffect(() => {
    const parts = wrapperRef.current!.querySelectorAll<HTMLElement>(
      `[${MOTION_DATA_ATTRIBUTE}]`,
    );
    const animations = Array.from(parts).flatMap(part => {
      const {duration, tracks} = JSON.parse(
        part.getAttribute(MOTION_DATA_ATTRIBUTE)!,
      ) as MotionData;
      return tracks.map(keyframes => {
        const animation = part.animate(keyframes, {
          duration,
          iterations: Infinity,
        });
        animation.pause();
        return animation;
      });
    });
    animationsRef.current = animations;
    return () => {
      for (const animation of animations) animation.cancel();
      animationsRef.current = [];
    };
  }, []);

  useEffect(() => {
    // Under reduced motion its still frame shows instead (asked each time, should it change)
    if (!shouldPlay || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      return;
    }
    const animations = animationsRef.current;
    for (const animation of animations) animation.play();
    return () => {
      // One already taken down, when the drawing leaves the page, stays down
      for (const animation of animations) {
        if (animation.playState !== 'idle') animation.pause();
      }
    };
  }, [shouldPlay]);

  return <div ref={wrapperRef}>{children}</div>;
};
