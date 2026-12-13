'use client';

import {type ReactNode, useEffect, useRef} from 'react';
import {REDUCED_MOTION_QUERY} from '@/components/ui/motion';
import {PLAY_IN_VIEW_SHARE} from './constants';

interface DrawingPlayerProps {
  /** A drawing whose first SVG holds SMIL animations that wait to be started */
  children: ReactNode;
}

/**
 * Plays a moving drawing while half of it is in the window: it starts from
 * its first frame the first time, loops for as long as it plays, pauses
 * whenever less than half is in, and goes on from where it paused when half
 * is back. Under reduced motion it doesn't play, and the drawing shows its
 * still frame instead.
 */
export const DrawingPlayer = ({children}: DrawingPlayerProps) => {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current!;
    const svg = wrapper.querySelector('svg')!;
    // Its clock stands still until it starts
    svg.pauseAnimations();
    let started = false;

    const start = () => {
      started = true;
      svg.setCurrentTime(0);
      for (const animation of svg.querySelectorAll<SVGAnimationElement>(
        'animate, animateMotion, animateTransform',
      )) {
        animation.beginElement();
      }
    };

    const observer = new IntersectionObserver(
      // The latest entry, should several crossings come in one callback
      entries => {
        const inView =
          entries[entries.length - 1].intersectionRatio >= PLAY_IN_VIEW_SHARE;
        // Under reduced motion its still frame shows instead (asked each time, should it change)
        if (!inView || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
          svg.pauseAnimations();
          return;
        }
        if (!started) start();
        svg.unpauseAnimations();
      },
      // The page's own window, even when the page sits in a frame
      {root: document, threshold: PLAY_IN_VIEW_SHARE},
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  return <div ref={wrapperRef}>{children}</div>;
};
