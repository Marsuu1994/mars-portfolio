import type {ReactNode} from 'react';
import {MovingGroup} from './MovingGroup';
import {MovingPart} from './MovingPart';
import {type Box, moveMotion} from './movingDrawing';

interface WipeRevealProps {
  /** The window the words show through, in the units of `parent` */
  box: Box;
  parent: Box;
  /** What the words' own SVG shows, when they are drawn about another origin than the window's */
  viewBox?: Box;
  /** When the words start showing, and when they all show, in seconds */
  from: number;
  to: number;
  playLength: number;
  /** The words */
  children: ReactNode;
}

/**
 * Words that show from left to right, as if written or typed: a window
 * slides right from just left of them while they slide back the same way
 * inside it, so they stand still and its left edge uncovers them. Both move
 * with `transform` alone, eased alike, so the compositor plays it.
 */
export const WipeReveal = ({
  box,
  parent,
  viewBox,
  from,
  to,
  playLength,
  children,
}: WipeRevealProps) => {
  const moments = [0, from, to, playLength];
  const slide = (start: number) =>
    moveMotion([{x: start}, {x: start}, {x: 0}, {x: 0}], moments);
  return (
    <MovingGroup
      box={box}
      parent={parent}
      motions={[slide(-box.width)]}
      playLength={playLength}
      clipped
    >
      <MovingPart
        box={box}
        parent={box}
        viewBox={viewBox}
        motions={[slide(box.width)]}
        playLength={playLength}
      >
        {children}
      </MovingPart>
    </MovingGroup>
  );
};
