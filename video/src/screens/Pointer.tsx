import {interpolate, useCurrentFrame} from 'remotion';
import {CURSOR_TRAVEL_FRAMES, PRESS_FRAMES} from '../constants';
import {progress} from '../motion';
import {Gesture, SWIPE_FRAMES, Target, type GestureEvent} from '../timeline';

export type Point = {x: number; y: number};

interface PointerProps {
  gestures: GestureEvent[];
  /** Where each target sits on this device's screen, in screen pixels. */
  targets: Record<Target, Point>;
  /** Where the laptop's cursor rests before its first click; the phone has none. */
  restingAt?: Point;
}

const RING_SIZE = 60;
const SWIPE_DISTANCE = 270;

/**
 * The owner's hand on a screen: on the laptop a cursor that travels to each
 * click and rings where it clicks; on the phone a fingertip that rings on a tap
 * and slides up from the home bar on a swipe home.
 */
export const Pointer = ({gestures, targets, restingAt}: PointerProps) => {
  const frame = useCurrentFrame();
  const last = gestures.filter(event => event.frame <= frame).at(-1);
  const next = gestures.find(event => event.frame > frame);

  const renderCursor = (start: Point) => {
    const from = last ? targets[last.target] : start;
    const to = next ? targets[next.target] : from;
    const travel = next
      ? interpolate(
          frame,
          [next.frame - CURSOR_TRAVEL_FRAMES, next.frame],
          [0, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: t => 1 - (1 - t) ** 3,
          },
        )
      : 0;
    const x = from.x + (to.x - from.x) * travel;
    const y = from.y + (to.y - from.y) * travel;
    return (
      <svg
        width={26}
        height={26}
        viewBox="0 0 26 26"
        style={{
          position: 'absolute',
          left: x,
          top: y,
          zIndex: 8,
          overflow: 'visible',
        }}
      >
        <path
          d="M0 0 L0 20 L6 15 L11 26 L15 24 L10 14 L18 14 Z"
          fill="#111"
          stroke="#fff"
          strokeWidth={1.2}
        />
      </svg>
    );
  };

  const renderRing = (event: GestureEvent) => {
    const shown = progress(frame, event.frame, PRESS_FRAMES);
    if (shown <= 0 || shown >= 1) return null;
    const {x, y} = targets[event.target];
    return (
      <div
        style={{
          position: 'absolute',
          left: x - RING_SIZE / 2,
          top: y - RING_SIZE / 2,
          width: RING_SIZE,
          height: RING_SIZE,
          borderRadius: '50%',
          zIndex: 7,
          border: '3px solid rgba(255, 255, 255, 0.9)',
          background:
            event.gesture === Gesture.Tap
              ? 'rgba(255, 255, 255, 0.45)'
              : 'transparent',
          opacity: 1 - shown,
          transform: `scale(${0.4 + 0.8 * shown})`,
        }}
      />
    );
  };

  const renderSwipe = (event: GestureEvent) => {
    const shown = progress(frame, event.frame, SWIPE_FRAMES);
    if (shown <= 0 || shown >= 1) return null;
    const {x, y} = targets[event.target];
    return (
      <div
        style={{
          position: 'absolute',
          left: x - RING_SIZE / 2,
          top: y - RING_SIZE / 2 - SWIPE_DISTANCE * shown,
          width: RING_SIZE,
          height: RING_SIZE,
          borderRadius: '50%',
          zIndex: 7,
          background: 'rgba(255, 255, 255, 0.55)',
          boxShadow: '0 0 0 2px rgba(255, 255, 255, 0.8)',
          opacity: Math.sin(shown * Math.PI),
        }}
      />
    );
  };

  const renderGesture = (event: GestureEvent) => {
    switch (event.gesture) {
      case Gesture.Click:
      case Gesture.Tap:
        return renderRing(event);
      case Gesture.SwipeHome:
        return renderSwipe(event);
      default: {
        const unhandled: never = event.gesture;
        throw new Error(`Unknown gesture: ${String(unhandled)}`);
      }
    }
  };

  return (
    <>
      {last ? renderGesture(last) : null}
      {restingAt ? renderCursor(restingAt) : null}
    </>
  );
};
