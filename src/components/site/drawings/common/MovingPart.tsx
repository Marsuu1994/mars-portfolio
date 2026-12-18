import type {ComponentProps, ReactNode} from 'react';
import type {Box} from './movingDrawing';
import {MovingGroup} from './MovingGroup';

interface MovingPartProps extends Omit<
  ComponentProps<typeof MovingGroup>,
  'children'
> {
  /**
   * What its own SVG shows of the drawing's units, when not its box: a part
   * drawn about its own origin, such as a card, sees that origin's
   * surroundings
   */
  viewBox?: Box;
  /** Its shapes, in the drawing's units */
  children: ReactNode;
}

/**
 * One moving part of a playing drawing: an HTML element laid over the
 * drawing, holding a small SVG of that part alone, moved by its motions on
 * `transform` and `opacity` (`movingBox.ts`).
 */
export const MovingPart = ({viewBox, children, ...group}: MovingPartProps) => {
  const {x, y, width, height} = viewBox ?? group.box;
  return (
    <MovingGroup {...group}>
      <svg
        viewBox={`${x} ${y} ${width} ${height}`}
        className="block size-full overflow-visible"
        aria-hidden
      >
        {children}
      </svg>
    </MovingGroup>
  );
};
