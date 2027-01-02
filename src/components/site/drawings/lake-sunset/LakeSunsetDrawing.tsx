import {SceneKind} from '../common/movingDrawing';
import {COMPACT_DRAWING_CANVAS} from '../constants';
import {MovingDrawingFrame} from '../MovingDrawingFrame';
import {DrawingPlayer} from '../DrawingPlayer';
import type {DrawingProps} from '../drawingProps';
import {LakeSunsetScene} from './LakeSunsetScene';

/**
 * A sunset by a lake, where the gold halo covers more than a line: the sun
 * sinks into the water, the water shimmers, and the window of a small house
 * on the shore lights up; then all of it goes back. Under reduced motion
 * the sun stands just over the water. When it plays:
 * `design/specs/drawings/lake-sunset-drawing.md`.
 */
export const LakeSunsetDrawing = ({label}: DrawingProps) => (
  <DrawingPlayer>
    <MovingDrawingFrame
      label={label}
      {...COMPACT_DRAWING_CANVAS}
      still={<LakeSunsetScene kind={SceneKind.Still} />}
    >
      <LakeSunsetScene kind={SceneKind.Playing} />
    </MovingDrawingFrame>
  </DrawingPlayer>
);
