/**
 * How a moving part's element is laid out and moved: placed over its
 * parent by shares of the parent's size, so it scales with the drawing, and
 * moved by shares of its own size, so a move in the drawing's units stays
 * the same at every width. Its motions are written onto it as data, for
 * `DrawingPlayer` to play.
 */
import type {CSSProperties} from 'react';
import {MOTION_DATA_ATTRIBUTE} from '../constants';
import {
  type Box,
  type Motion,
  MotionProperty,
  type Placement,
  type Point,
} from './movingDrawing';

/**
 * How far away a part turned in depth is seen from, in CSS pixels: about 40
 * of the drawing's units at the width a case drawing shows
 */
const DEPTH_PERSPECTIVE_PX = 36;

/** A share of `whole`, as a CSS percentage */
const percentOf = (part: number, whole: number) =>
  `${Number(((part / whole) * 100).toFixed(4))}%`;

/** What a moving part's motions are written down as, for `DrawingPlayer` */
export interface MotionData {
  /** One time round of the play, in milliseconds */
  duration: number;
  /** Each motion's keyframes, for `Element.animate` */
  tracks: Keyframe[][];
}

/** Whether any step of a transform motion turns the part in depth */
const turnsInDepth = (steps: readonly {value: Placement}[]) =>
  steps.some(
    ({value: {rotateX, rotateY}}) =>
      rotateX !== undefined || rotateY !== undefined,
  );

/**
 * A placement as a CSS transform on an element `size` big. Every step of
 * one motion writes the same functions, so the browser moves each on its
 * own from step to step.
 */
const transformOf = (
  {
    x: across = 0,
    y: down = 0,
    rotate = 0,
    scaleX = 1,
    scaleY = 1,
    rotateX = 0,
    rotateY = 0,
  }: Placement,
  {width, height}: Box,
  inDepth: boolean,
) =>
  [
    `translate(${percentOf(across, width)}, ${percentOf(down, height)})`,
    inDepth
      ? `perspective(${DEPTH_PERSPECTIVE_PX}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
      : '',
    `rotate(${rotate}deg)`,
    `scale(${scaleX}, ${scaleY})`,
  ]
    .filter(Boolean)
    .join(' ');

/** A motion's values as CSS, step by step */
const cssValuesOf = ({property, steps}: Motion, size: Box) => {
  switch (property) {
    case MotionProperty.Opacity:
      return steps.map(({value}) => String(value));
    case MotionProperty.Transform: {
      const inDepth = turnsInDepth(steps);
      return steps.map(({value}) => transformOf(value, size, inDepth));
    }
    default: {
      const unhandled: never = property;
      throw new Error(`Unknown motion: ${String(unhandled)}`);
    }
  }
};

interface MovingBoxOptions {
  /** Where the part sits, in the drawing's units */
  box: Box;
  /** The box it sits in: the canvas, or the group it moves with */
  parent: Box;
  /** The point it turns and scales about, in the drawing's units */
  origin?: Point;
  motions: readonly Motion[];
  playLength: number;
}

/**
 * The style and data of a moving part's element: where it sits, where it
 * stands before the drawing plays (each motion's first step), and its
 * motions, for `DrawingPlayer`.
 */
export const movingBoxProps = ({
  box,
  parent: {
    x: parentLeft,
    y: parentTop,
    width: parentWidth,
    height: parentHeight,
  },
  origin,
  motions,
  playLength,
}: MovingBoxOptions) => {
  const {x: left, y: top, width, height} = box;
  const {x: originX, y: originY} = origin ?? {
    x: left + width / 2,
    y: top + height / 2,
  };
  const style: CSSProperties = {
    left: percentOf(left - parentLeft, parentWidth),
    top: percentOf(top - parentTop, parentHeight),
    width: percentOf(width, parentWidth),
    height: percentOf(height, parentHeight),
    transformOrigin: `${percentOf(originX - left, width)} ${percentOf(originY - top, height)}`,
  };
  const tracks = motions.map(motion => {
    const {property, steps} = motion;
    const values = cssValuesOf(motion, box);
    // Before the drawing plays, the part stands where its motion starts
    Object.assign(style, {[property]: values[0]});
    return steps.map(({at, easing}, index): Keyframe => ({
      offset: at / playLength,
      easing,
      [property]: values[index],
    }));
  });
  const data: MotionData = {duration: playLength * 1000, tracks};
  return {
    style,
    [MOTION_DATA_ATTRIBUTE]:
      motions.length > 0 ? JSON.stringify(data) : undefined,
  };
};
