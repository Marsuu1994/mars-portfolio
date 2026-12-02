'use client';

import {useEffect, useRef} from 'react';
import {classNames} from '../classNames';
import {CANVAS_LAYERS, CANVAS_LAYER_CLASSES} from './constants';
import {startFireworks} from './fireworksEngine';

/**
 * Pencil fireworks, drawn on canvases that never take a click. On desktop
 * they go off in the margins of the element marked with
 * `FIREWORKS_SHEET_PROPS`, drawn on a canvas per margin behind it, and on
 * the sheet in the sections marked with `FIREWORKS_OPEN_PROPS`, drawn on a
 * canvas on top of it that covers only those in the window. On a phone they go off behind the content, across the
 * window, and stay off every element marked with `FIREWORKS_AVOID_PROPS`
 * outside an open section. The engine sizes and places each canvas.
 */
export const Fireworks = () => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    return startFireworks(Array.from(layer.querySelectorAll('canvas')));
  }, []);

  return (
    // Each canvas is placed on its own, so each takes its own place in the page's stacking
    <div ref={layerRef} aria-hidden="true" className="contents">
      {CANVAS_LAYERS.map((layer, index) => (
        <canvas
          key={index}
          className={classNames(
            'pointer-events-none top-0 left-0 w-0',
            CANVAS_LAYER_CLASSES[layer],
          )}
        />
      ))}
    </div>
  );
};
