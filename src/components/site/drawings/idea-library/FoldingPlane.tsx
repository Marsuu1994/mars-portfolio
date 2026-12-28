import {DRAWING_PEN} from '../common/drawingPen';
import {MovingGroup} from '../common/MovingGroup';
import {MovingPart} from '../common/MovingPart';
import {
  AT_ONCE,
  curveMotion,
  fadeMotion,
  moveMotion,
} from '../common/movingDrawing';
import {CASE_DRAWING_BOX} from '../constants';
import {FLIGHT_CURVE, SPARK} from './geometry';
import {AT, PLAY_LENGTH, shownBetween} from './timeline';
import {Shape} from '../common/Shape';

/** How far the sheet and the plane reach from their middle, with room for the halo */
const PLANE_REACH = 14;
/** The box they are drawn in, about their middle, and where it sits, where the idea was */
const PLANE_VIEW = {
  x: -PLANE_REACH,
  y: -PLANE_REACH,
  width: PLANE_REACH * 2,
  height: PLANE_REACH * 2,
};
const PLANE_BOX = {
  ...PLANE_VIEW,
  x: SPARK.x - PLANE_REACH,
  y: SPARK.y - PLANE_REACH,
};

/** The sheet's two halves, either side of its crease, and the plane's two wings, either side of the same crease */
const SHEET_HALVES = [
  {shape: 'M8 0V-8H-8V0Z', shut: 90},
  {shape: 'M8 0V8H-8V0Z', shut: -90},
];
const PLANE_WINGS = [
  {shape: 'M12 0L-10 -8L-4 0Z', shut: 90},
  {shape: 'M12 0L-10 8L-4 0Z', shut: -90},
];
/** The fold speeding up as the halves close, and the wings slowing as they open */
const CLOSING = 'cubic-bezier(0.45, 0, 1, 1)';
const OPENING = 'cubic-bezier(0, 0, 0.2, 1)';

/**
 * The sheet that shows where the idea was and folds into a paper plane:
 * its two halves fold shut on its crease, turning in depth until only the
 * crease shows, and the plane's two wings open from that same crease. Then
 * the plane flies along a curve, its nose following it, into the inbox.
 */
export const FoldingPlane = () => {
  const moments = [
    0,
    AT.fold,
    AT.foldedShut,
    AT.foldedShut + 0.01,
    PLAY_LENGTH,
  ];
  return (
    <MovingGroup
      box={PLANE_BOX}
      parent={CASE_DRAWING_BOX}
      origin={SPARK}
      motions={[
        shownBetween(AT.sheetShows, AT.landing - 0.05, 0.15),
        curveMotion(FLIGHT_CURVE, AT.takeOff, AT.landing, PLAY_LENGTH, true),
      ]}
      playLength={PLAY_LENGTH}
    >
      {SHEET_HALVES.map(({shape, shut}) => (
        <MovingPart
          key={shape}
          box={PLANE_BOX}
          parent={PLANE_BOX}
          viewBox={PLANE_VIEW}
          motions={[
            moveMotion(
              [
                {rotateX: 0},
                {rotateX: 0},
                {rotateX: shut},
                {rotateX: shut},
                {rotateX: shut},
              ],
              moments,
              CLOSING,
            ),
            // Shut, edge on, it gives way to the wings
            fadeMotion([1, 1, 1, 0, 0], moments, AT_ONCE),
          ]}
          playLength={PLAY_LENGTH}
        >
          <Shape as="path" pen={DRAWING_PEN.fineBox} d={shape} />
        </MovingPart>
      ))}
      {PLANE_WINGS.map(({shape, shut}) => (
        <MovingPart
          key={shape}
          box={PLANE_BOX}
          parent={PLANE_BOX}
          viewBox={PLANE_VIEW}
          motions={[
            moveMotion(
              [
                {rotateX: shut},
                {rotateX: shut},
                {rotateX: shut},
                {rotateX: shut},
                {rotateX: 0},
                {rotateX: 0},
              ],
              [
                0,
                AT.fold,
                AT.foldedShut,
                AT.foldedShut + 0.01,
                AT.folded,
                PLAY_LENGTH,
              ],
              OPENING,
            ),
            fadeMotion([0, 0, 0, 1, 1], moments, AT_ONCE),
          ]}
          playLength={PLAY_LENGTH}
        >
          <Shape as="path" pen={DRAWING_PEN.fineBox} d={shape} />
        </MovingPart>
      ))}
    </MovingGroup>
  );
};
