'use client';

import {useEffect, useRef} from 'react';
import {CANVAS_COUNT} from './constants';
import {startFireworks} from './fireworksHost';

/**
 * Pencil fireworks in the background, behind the content: they never take a
 * click. On desktop they stay in the margins of the element marked with
 * `FIREWORKS_SHEET_PROPS`, drawn on a canvas per margin; on a phone they stay
 * off every element marked with `FIREWORKS_AVOID_PROPS` and everything that
 * can be tapped, drawn on one canvas across the window. The canvases are
 * handed to a worker that draws them, off the page's main thread
 * (fireworksHost.ts).
 */
export const Fireworks = () => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    return startFireworks(Array.from(layer.querySelectorAll('canvas')));
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    >
      {Array.from({length: CANVAS_COUNT}, (_, index) => (
        <canvas key={index} className="absolute top-0 left-0 h-full w-0" />
      ))}
    </div>
  );
};
