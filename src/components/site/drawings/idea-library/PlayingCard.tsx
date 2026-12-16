import {DRAWING_PEN} from '../common/drawingPen';
import {MovingGroup} from '../common/MovingGroup';
import {MovingPart} from '../common/MovingPart';
import {WipeReveal} from '../common/WipeReveal';
import {
  type Box,
  type Point,
  fadeMotion,
  moveMotion,
} from '../common/movingDrawing';
import {CASE_DRAWING_BOX} from '../constants';
import {CardFace} from './CardFace';
import {
  CARD,
  CARD_NUMBER,
  CARD_NUMBER_PLACE,
  CARD_NUMBER_WINDOW,
  CARD_PLACES,
  CARD_TAG,
  CARD_VIEW,
  PULLED_TILT,
  SPINE,
} from './geometry';
import {AT, FADE_OUT, PLAY_LENGTH} from './timeline';

/** How small the card is in the tray, and as a spine, than on the desk */
const CARD_IN_TRAY_SCALE = 0.45;
const SPINE_SCALE = {
  scaleX: SPINE.width / CARD.width,
  scaleY: SPINE.height / CARD.height,
};

/** The card's view, about its middle, placed where it starts: in the tray */
const atTray = ({x, y, width, height}: Box): Box => ({
  x: CARD_PLACES.inTray.x + x,
  y: CARD_PLACES.inTray.y + y,
  width,
  height,
});
const CARD_BOX = atTray(CARD_VIEW);
/** A move from the tray to `place` */
const fromTray = ({x, y}: Point) => ({
  x: x - CARD_PLACES.inTray.x,
  y: y - CARD_PLACES.inTray.y,
});

/**
 * The idea as a card: it lands in the inbox, is taken out onto the desk,
 * numbered and tagged, files as a spine and comes back out at a slant. It
 * moves, turns and scales in three groups, one inside the next, each on its
 * own times; its number and tag show on it as Claude writes them.
 */
export const PlayingCard = () => {
  const uniform = (scale: number) => ({scaleX: scale, scaleY: scale});
  return (
    <MovingGroup
      box={CARD_BOX}
      parent={CASE_DRAWING_BOX}
      origin={CARD_PLACES.inTray}
      motions={[
        fadeMotion(
          [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
          [
            0,
            AT.landing,
            AT.landing + 0.15,
            AT.filed,
            AT.filed + 0.1,
            AT.pull,
            AT.pull + 0.1,
            FADE_OUT,
            FADE_OUT + 0.3,
            PLAY_LENGTH,
          ],
        ),
        moveMotion(
          [
            CARD_PLACES.inTray,
            CARD_PLACES.inTray,
            CARD_PLACES.out,
            CARD_PLACES.desk,
            CARD_PLACES.desk,
            CARD_PLACES.spine,
            CARD_PLACES.spine,
            CARD_PLACES.pulled,
            CARD_PLACES.pulled,
          ].map(fromTray),
          [
            0,
            AT.lift,
            AT.out,
            AT.onDesk,
            AT.file,
            AT.filed,
            AT.pull,
            AT.pulled,
            PLAY_LENGTH,
          ],
        ),
      ]}
      playLength={PLAY_LENGTH}
    >
      <MovingGroup
        box={CARD_BOX}
        parent={CARD_BOX}
        origin={CARD_PLACES.inTray}
        motions={[
          moveMotion(
            [
              {rotate: 0},
              {rotate: 0},
              {rotate: PULLED_TILT},
              {rotate: PULLED_TILT},
            ],
            [0, AT.pull, AT.pulled, PLAY_LENGTH],
          ),
        ]}
        playLength={PLAY_LENGTH}
      >
        <MovingGroup
          box={CARD_BOX}
          parent={CARD_BOX}
          origin={CARD_PLACES.inTray}
          motions={[
            moveMotion(
              [
                uniform(0.2),
                uniform(0.2),
                uniform(CARD_IN_TRAY_SCALE),
                uniform(CARD_IN_TRAY_SCALE),
                uniform(0.5),
                uniform(1),
                uniform(1),
                SPINE_SCALE,
                SPINE_SCALE,
                uniform(1),
                uniform(1),
              ],
              [
                0,
                AT.landing,
                AT.landing + 0.3,
                AT.lift,
                AT.out,
                AT.onDesk,
                AT.file,
                AT.filed,
                AT.pull,
                AT.pulled,
                PLAY_LENGTH,
              ],
            ),
          ]}
          playLength={PLAY_LENGTH}
        >
          <MovingPart
            box={CARD_BOX}
            parent={CARD_BOX}
            viewBox={CARD_VIEW}
            playLength={PLAY_LENGTH}
          >
            <CardFace written={false} />
          </MovingPart>
          <MovingPart
            box={atTray(CARD_TAG)}
            parent={CARD_BOX}
            viewBox={CARD_TAG}
            motions={[
              fadeMotion([0, 0, 1, 1], [0, AT.tag, AT.tag + 0.15, PLAY_LENGTH]),
            ]}
            playLength={PLAY_LENGTH}
          >
            <rect className={DRAWING_PEN.accent} {...CARD_TAG} />
          </MovingPart>
          <WipeReveal
            box={atTray(CARD_NUMBER_WINDOW)}
            parent={CARD_BOX}
            viewBox={CARD_NUMBER_WINDOW}
            from={AT.write}
            to={AT.tag}
            playLength={PLAY_LENGTH}
          >
            <text className={DRAWING_PEN.label} {...CARD_NUMBER_PLACE}>
              {CARD_NUMBER}
            </text>
          </WipeReveal>
        </MovingGroup>
      </MovingGroup>
    </MovingGroup>
  );
};
