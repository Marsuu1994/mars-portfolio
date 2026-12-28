import {SceneKind} from '../common/movingDrawing';
import {CASE_DRAWING_CANVAS} from '../constants';
import {MovingDrawingFrame} from '../MovingDrawingFrame';
import {DrawingPlayer} from '../DrawingPlayer';
import type {DrawingProps} from '../drawingProps';
import {IdeaLibraryScene} from './IdeaLibraryScene';

/**
 * Ideas Library's picture: a passing idea is caught, filed and found again.
 * It plays over and over while half of it is in the window, a round, its
 * last frame held for two seconds, and again; under reduced motion it shows
 * that last frame, still (`design/specs/drawings/idea-library-drawing.md`). Drawn on
 * the case drawing canvas in the theme's variables, so it follows the
 * theme; Claude's icon keeps its own colours in both themes.
 */
export const IdeaLibraryDrawing = ({label}: DrawingProps) => (
  <DrawingPlayer>
    <MovingDrawingFrame
      label={label}
      {...CASE_DRAWING_CANVAS}
      still={<IdeaLibraryScene kind={SceneKind.Still} />}
    >
      <IdeaLibraryScene kind={SceneKind.Playing} />
    </MovingDrawingFrame>
  </DrawingPlayer>
);
