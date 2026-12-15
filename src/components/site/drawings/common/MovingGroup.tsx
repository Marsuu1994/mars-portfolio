import type {ReactNode} from 'react';
import {classNames} from '@/components/ui/classNames';
import {movingBoxProps} from './movingBox';
import type {Box, Motion, Point} from './movingDrawing';

interface MovingGroupProps {
  /** Where the group sits, in the drawing's units */
  box: Box;
  /** The box it sits in: the canvas, or the group it moves with */
  parent: Box;
  /** The point it turns and scales about */
  origin?: Point;
  motions?: readonly Motion[];
  playLength: number;
  /** Whether it shows only what falls inside its box, as a window does */
  clipped?: boolean;
  /** The moving parts and groups that move with it, each placed in its box */
  children: ReactNode;
}

/**
 * Moving parts that move together: one HTML element whose motions carry
 * every part in it, each of which may move on its own besides, such as the
 * card that rises, turns and narrows while its number is written on it.
 */
export const MovingGroup = ({
  box,
  parent,
  origin,
  motions = [],
  playLength,
  clipped = false,
  children,
}: MovingGroupProps) => (
  <div
    className={classNames('absolute', clipped ? 'overflow-hidden' : '')}
    {...movingBoxProps({box, parent, origin, motions, playLength})}
  >
    {children}
  </div>
);
