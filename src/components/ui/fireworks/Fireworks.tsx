'use client';

import {useEffect, useRef} from 'react';
import {startFireworks} from './fireworksEngine';

/**
 * Pencil fireworks in the background, behind the content: they never take a
 * click. On desktop they stay in the margins of the element marked with
 * `FIREWORKS_SHEET_PROPS`; on a phone they stay off every element marked with
 * `FIREWORKS_AVOID_PROPS`.
 */
export const Fireworks = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    return startFireworks(canvas, context);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 size-full"
    />
  );
};
