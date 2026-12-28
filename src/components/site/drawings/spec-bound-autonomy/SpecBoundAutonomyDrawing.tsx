import {CASE_DRAWING_CANVAS} from '../constants';
import {MovingDrawingFrame} from '../MovingDrawingFrame';
import {DrawingPlayer} from '../DrawingPlayer';
import type {DrawingProps} from '../drawingProps';
import {SceneKind} from '../common/movingDrawing';
import {SpecBoundAutonomyScene} from './SpecBoundAutonomyScene';

/**
 * Engineering case 1, Spec-Bound Autonomy: the build goes from the spec to
 * prod through four test gates, and plays over and over while half of it is
 * in the window: the first round fails at INT and goes back to redo, the
 * second passes and ships. Under reduced motion it shows the first round failing,
 * still. Drawn on the case drawing canvas in the theme's variables, so it
 * follows the theme; the two app icons keep their own colours in both themes.
 */
export const SpecBoundAutonomyDrawing = ({label}: DrawingProps) => (
  <DrawingPlayer>
    <MovingDrawingFrame
      label={label}
      {...CASE_DRAWING_CANVAS}
      still={<SpecBoundAutonomyScene kind={SceneKind.Still} />}
    >
      <SpecBoundAutonomyScene kind={SceneKind.Playing} />
    </MovingDrawingFrame>
  </DrawingPlayer>
);
