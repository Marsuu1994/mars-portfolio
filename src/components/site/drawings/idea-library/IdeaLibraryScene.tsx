import {ClaudeIcon} from '../common/ClaudeIcon';
import {GlowDot} from '../common/GlowDot';
import {MePersona} from '../common/MePersona';
import {type SceneKind, isPlaying} from '../common/movingDrawing';
import {DRAWING_PEN} from '../common/drawingPen';
import {CASE_DRAWING_CANVAS} from '../constants';
import {
  CARD,
  CARD_PLACES,
  CASE,
  CASE_LABEL_Y,
  CLAUDE_AT_DESK,
  CLAUDE_AT_SPINE,
  CLAUDE_SIZE,
  COLUMN_X,
  FLIGHT,
  FOUND_OUTLINE,
  INBOX,
  INBOX_BACK,
  INBOX_FRONT,
  INBOX_LABEL_Y,
  ME,
  PULLED_TILT,
  SEARCH,
  SHELVES,
  SPARK,
  SPINE,
  type Shelf,
  WAY_BACK,
  bookLeft,
} from './geometry';
import {PEN} from './pen';
import {
  AT,
  FADE_OUT,
  PLAY_LENGTH,
  eased,
  easedAlong,
  shownBetween,
} from './timeline';

interface IdeaLibrarySceneProps {
  kind: SceneKind;
}

/** The drawing's words (spec IL-2) */
const LIBRARY_LABEL = 'IDEAS LIBRARY';
const INBOX_LABEL = 'INBOX';
const CARD_NUMBER = 'NO. 043';
const QUERY = 'paper planes';

/**
 * The masks and clips the playing drawing refers to by id. Only the playing
 * drawing has them, and the page shows it once.
 */
const TRAY_MASK_ID = 'idea-library-tray';
const WRITE_CLIP_ID = 'idea-library-write';
const TYPE_CLIP_ID = 'idea-library-type';

/** The sheet of paper and the plane it folds into: five points each, one to one */
const SHEET = 'M8 -8L-8 -8L-8 0L-8 8L8 8Z';
const PLANE = 'M12 0L-10 -8L-4 0L-10 8L12 0Z';
const SHEET_CREASE = 'M8 0L-8 0';
const PLANE_CREASE = 'M12 0L-4 0';
/** When the sheet folds */
const FOLD = [0, AT.fold, AT.folded, PLAY_LENGTH];

/** The idea's four rays */
const RAYS = 'M0 -9V-13M0 9V13M-9 0H-13M9 0H13';

/** How small the card is in the tray, and as a spine, than on the desk */
const CARD_IN_TRAY_SCALE = 0.45;
const SPINE_SCALE = `${SPINE.width / CARD.width} ${SPINE.height / CARD.height}`;

/** The card's red tag: on the card's top edge, and on the spine's */
const CARD_TAG = {x: 26, y: -38, width: 14, height: 6};
const SPINE_TAG = {inset: 3, width: 8, height: 6};

/** How wide the search box's words are once typed, and where they start */
const QUERY_WIDTH = 70;
const QUERY_LEFT = COLUMN_X - 29;
const QUERY_BASELINE = 302.5;

/** A place, as an SVG translate */
const translateTo = ({x, y}: {x: number; y: number}) => `${x} ${y}`;

/** Books standing side by side on a shelf: every third one washed, its gap left empty */
const renderShelf = ({bottom, widths, heights, gap}: Shelf) =>
  widths.map((width, index) => {
    if (index === gap) return null;
    const height = heights[index % heights.length];
    return (
      <rect
        key={index}
        className={index % 3 === 1 ? DRAWING_PEN.wash : DRAWING_PEN.quietBox}
        x={bookLeft(widths, index)}
        y={bottom - height}
        width={width}
        height={height}
      />
    );
  });

/**
 * The Ideas Library drawing's picture (spec IL-1): an idea pops up over my
 * head, folds into a paper plane and flies into the inbox; Claude takes the
 * card out onto the desk, numbers it, tags it and files it on the bookcase;
 * when I search for it, it is pulled out and comes back to me. Drawn either
 * playing, on the start of a round with its animations (spec IL-3), or as
 * the round's last frame, still (spec IL-4).
 */
export const IdeaLibraryScene = ({kind}: IdeaLibrarySceneProps) => {
  const playing = isPlaying(kind);

  const renderBookcase = () => (
    <>
      <text className={DRAWING_PEN.label} x={CASE.left} y={CASE_LABEL_Y}>
        {LIBRARY_LABEL}
      </text>
      <path
        className={DRAWING_PEN.quietLine}
        d={`M${CASE.left} ${CASE.top}H${CASE.right}M${CASE.left} ${CASE.top}V${CASE.bottom}M${CASE.right} ${CASE.top}V${CASE.bottom}`}
      />
      <path
        className={DRAWING_PEN.fineLine}
        d={`M${CASE.left} ${CASE.middle}H${CASE.right}M${CASE.left} ${CASE.bottom}H${CASE.right}`}
      />
      {SHELVES.map(shelf => (
        <g key={shelf.bottom}>{renderShelf(shelf)}</g>
      ))}
    </>
  );

  /** The gap's dashed outline, once the card is pulled out of it (spec IL-4-1, MO-2-8) */
  const renderGapOutline = () => (
    <rect
      className={PEN.gapOutline}
      x={SPINE.left}
      y={SPINE.top}
      width={SPINE.width}
      height={SPINE.height}
      opacity={playing ? 0 : 1}
    >
      {playing && (
        <animate attributeName="opacity" {...shownBetween(AT.pull + 0.05)} />
      )}
    </rect>
  );

  /** The filed spine, with its red tag, and the red outline that lights when it is found (spec MO-2-5, MO-2-7) */
  const renderSpine = () => (
    <>
      <g opacity={0}>
        <animate
          attributeName="opacity"
          {...eased(
            [0, 0, 1, 1, 0, 0],
            [0, AT.filed, AT.filed + 0.1, AT.pull, AT.pull + 0.05, PLAY_LENGTH],
          )}
        />
        <rect
          className={DRAWING_PEN.fineBox}
          x={SPINE.left}
          y={SPINE.top}
          width={SPINE.width}
          height={SPINE.height}
        />
        <rect
          className={DRAWING_PEN.accent}
          x={SPINE.left + SPINE_TAG.inset}
          y={SPINE.top - SPINE_TAG.height}
          width={SPINE_TAG.width}
          height={SPINE_TAG.height}
        />
      </g>
      <rect
        className={PEN.foundOutline}
        x={SPINE.left - FOUND_OUTLINE.side}
        y={SPINE.top - FOUND_OUTLINE.above}
        width={SPINE.width + FOUND_OUTLINE.side * 2}
        height={SPINE.height + FOUND_OUTLINE.above + FOUND_OUTLINE.below}
        rx={FOUND_OUTLINE.radius}
        opacity={0}
      >
        <animate
          attributeName="opacity"
          {...shownBetween(AT.found, AT.pull, 0.15)}
        />
      </rect>
    </>
  );

  /** The faint dashed line from the pulled-out card back to me (spec IL-4-2) */
  const renderWayBack = () => (
    <path className={PEN.wayBack} d={WAY_BACK} opacity={playing ? 0 : 1}>
      {playing && (
        <animate attributeName="opacity" {...shownBetween(AT.pulled + 0.1)} />
      )}
    </path>
  );

  const renderInbox = () => (
    <>
      <path className={DRAWING_PEN.quietLine} d={INBOX_BACK} />
      <path className={DRAWING_PEN.fineBox} d={INBOX_FRONT} />
      <text
        className={DRAWING_PEN.label}
        x={INBOX.x}
        y={INBOX_LABEL_Y}
        textAnchor="middle"
      >
        {INBOX_LABEL}
      </text>
    </>
  );

  /** The idea over my head: a red dot that pops up with four short rays (spec MO-2-1) */
  const renderIdea = () => (
    <g transform={`translate(${translateTo(SPARK)})`}>
      <g transform="scale(0)">
        <animateTransform
          attributeName="transform"
          type="scale"
          {...eased(
            [0, 0, 1.3, 1, 1, 0, 0],
            [
              0,
              AT.ideaPops,
              AT.ideaPeaks,
              AT.ideaSettles,
              AT.ideaShrinks,
              AT.ideaGone,
              PLAY_LENGTH,
            ],
          )}
        />
        <GlowDot dotClassName={PEN.idea} glowClassName={PEN.ideaGlow} />
        <g opacity={0}>
          <animate
            attributeName="opacity"
            {...shownBetween(AT.raysShow, AT.raysGo, 0.15)}
          />
          <path className={DRAWING_PEN.fineAccentLine} d={RAYS} />
        </g>
      </g>
    </g>
  );

  /** The sheet that folds into a paper plane and flies into the inbox (spec MO-2-1, MO-2-2) */
  const renderPlane = () => (
    <g opacity={0}>
      <animate
        attributeName="opacity"
        {...shownBetween(AT.sheetShows, AT.landing - 0.05, 0.15)}
      />
      <animateMotion
        path={FLIGHT}
        rotate="auto"
        {...easedAlong([0, 0, 1, 1], [0, AT.takeOff, AT.landing, PLAY_LENGTH])}
      />
      <path className={DRAWING_PEN.fineBox} d={SHEET}>
        <animate
          attributeName="d"
          {...eased([SHEET, SHEET, PLANE, PLANE], FOLD)}
        />
      </path>
      <path className={DRAWING_PEN.fineLine} d={SHEET_CREASE}>
        <animate
          attributeName="d"
          {...eased(
            [SHEET_CREASE, SHEET_CREASE, PLANE_CREASE, PLANE_CREASE],
            FOLD,
          )}
        />
      </path>
    </g>
  );

  /** The card's face, about its middle: its number, its tag and lines standing in for its text */
  const renderCardFace = () => (
    <>
      {playing && (
        <clipPath id={WRITE_CLIP_ID}>
          <rect x={-40} y={-26} height={16} width={0}>
            <animate
              attributeName="width"
              {...eased([0, 0, 60, 60], [0, AT.write, AT.tag, PLAY_LENGTH])}
            />
          </rect>
        </clipPath>
      )}
      <rect
        className={DRAWING_PEN.fineBox}
        x={-CARD.width / 2}
        y={-CARD.height / 2}
        width={CARD.width}
        height={CARD.height}
      />
      <rect
        className={DRAWING_PEN.accent}
        {...CARD_TAG}
        opacity={playing ? 0 : 1}
      >
        {playing && (
          <animate
            attributeName="opacity"
            {...eased([0, 0, 1, 1], [0, AT.tag, AT.tag + 0.15, PLAY_LENGTH])}
          />
        )}
      </rect>
      <text
        className={DRAWING_PEN.label}
        x={-38}
        y={-14}
        clipPath={playing ? `url(#${WRITE_CLIP_ID})` : undefined}
      >
        {CARD_NUMBER}
      </text>
      <path
        className={DRAWING_PEN.quietLine}
        d="M-38 0H38M-38 12H28M-38 24H6"
      />
    </>
  );

  /**
   * The idea as a card (spec MO-2-2 to MO-2-8): it lands in the inbox, is
   * taken out onto the desk, numbered and tagged, files as a spine and
   * comes back out at a slant. While it is in the tray, the tray's front
   * hides its lower part.
   */
  const renderPlayingCard = () => (
    <>
      <mask
        id={TRAY_MASK_ID}
        maskUnits="userSpaceOnUse"
        x={0}
        y={0}
        {...CASE_DRAWING_CANVAS}
      >
        <rect {...CASE_DRAWING_CANVAS} fill="#fff" />
        <path d={INBOX_FRONT} fill="#000">
          <animate
            attributeName="opacity"
            {...eased([1, 1, 0, 0], [0, AT.out, AT.out + 0.01, PLAY_LENGTH])}
          />
        </path>
      </mask>
      <g mask={`url(#${TRAY_MASK_ID})`}>
        <g opacity={0}>
          <animate
            attributeName="opacity"
            {...eased(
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
            )}
          />
          <animateTransform
            attributeName="transform"
            type="translate"
            {...eased(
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
              ].map(translateTo),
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
            )}
          />
          <g>
            <animateTransform
              attributeName="transform"
              type="rotate"
              {...eased(
                [0, 0, PULLED_TILT, PULLED_TILT],
                [0, AT.pull, AT.pulled, PLAY_LENGTH],
              )}
            />
            <g>
              <animateTransform
                attributeName="transform"
                type="scale"
                {...eased(
                  [
                    0.2,
                    0.2,
                    CARD_IN_TRAY_SCALE,
                    CARD_IN_TRAY_SCALE,
                    0.5,
                    1,
                    1,
                    SPINE_SCALE,
                    SPINE_SCALE,
                    1,
                    1,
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
                )}
              />
              {renderCardFace()}
            </g>
          </g>
        </g>
      </g>
    </>
  );

  /** The card pulled out of the gap at a slant, as the last frame shows it (spec IL-4-1) */
  const renderPulledCard = () => (
    <g
      transform={`translate(${translateTo(CARD_PLACES.pulled)}) rotate(${PULLED_TILT})`}
    >
      {renderCardFace()}
    </g>
  );

  /** Claude, by the desk while it writes on the card, then by the spine (spec MO-2-3 to MO-2-8) */
  const renderClaude = () => (
    <g opacity={0}>
      <animate
        attributeName="opacity"
        {...eased(
          [0, 0, 1, 1, 0, 0, 1, 1, 0, 0],
          [
            0,
            AT.claude,
            AT.claude + 0.2,
            AT.filed + 0.2,
            AT.filed + 0.5,
            AT.found - 0.2,
            AT.found,
            AT.found + 0.8,
            AT.found + 1.1,
            PLAY_LENGTH,
          ],
        )}
      />
      <animateTransform
        attributeName="transform"
        type="translate"
        {...eased(
          [
            '0 0',
            '0 0',
            translateTo({
              x: CLAUDE_AT_SPINE.x - CLAUDE_AT_DESK.x,
              y: CLAUDE_AT_SPINE.y - CLAUDE_AT_DESK.y,
            }),
            translateTo({
              x: CLAUDE_AT_SPINE.x - CLAUDE_AT_DESK.x,
              y: CLAUDE_AT_SPINE.y - CLAUDE_AT_DESK.y,
            }),
          ],
          [0, AT.file, AT.filed, PLAY_LENGTH],
        )}
      />
      <ClaudeIcon
        left={CLAUDE_AT_DESK.x}
        top={CLAUDE_AT_DESK.y}
        size={CLAUDE_SIZE}
      />
    </g>
  );

  /** The search box under me, with paper planes typed into it (spec IL-4-3, MO-2-6) */
  const renderSearch = () => (
    <g opacity={playing ? 0 : 1}>
      {playing && (
        <>
          <animate attributeName="opacity" {...shownBetween(AT.query)} />
          <clipPath id={TYPE_CLIP_ID}>
            <rect
              x={QUERY_LEFT - 1}
              y={SEARCH.top}
              height={SEARCH.height}
              width={0}
            >
              <animate
                attributeName="width"
                {...eased(
                  [0, 0, QUERY_WIDTH, QUERY_WIDTH],
                  [0, AT.query + 0.2, AT.query + 1, PLAY_LENGTH],
                )}
              />
            </rect>
          </clipPath>
        </>
      )}
      <rect
        className={DRAWING_PEN.fineBox}
        x={SEARCH.left}
        y={SEARCH.top}
        width={SEARCH.width}
        height={SEARCH.height}
        rx={SEARCH.height / 2}
      />
      <circle
        className={DRAWING_PEN.fineLine}
        cx={SEARCH.left + 13}
        cy={SEARCH.top + 9}
        r={3.6}
      />
      <path
        className={DRAWING_PEN.fineLine}
        d={`M${SEARCH.left + 15.6} ${SEARCH.top + 11.6}L${SEARCH.left + 18} ${SEARCH.top + 14}`}
      />
      <text
        className={PEN.query}
        x={QUERY_LEFT}
        y={QUERY_BASELINE}
        clipPath={playing ? `url(#${TYPE_CLIP_ID})` : undefined}
      >
        {QUERY}
      </text>
    </g>
  );

  /** The red dot that runs from the card back to me, and the red ring that lights around me (spec MO-2-9) */
  const renderComingBack = () => (
    <>
      <g opacity={0}>
        <animate
          attributeName="opacity"
          {...shownBetween(AT.pulled, AT.home, 0.1)}
        />
        <animateMotion
          path={WAY_BACK}
          rotate="0"
          {...easedAlong([0, 0, 1, 1], [0, AT.pulled, AT.home, PLAY_LENGTH])}
        />
        <GlowDot dotClassName={PEN.idea} glowClassName={PEN.ideaGlow} />
      </g>
      <circle
        className={DRAWING_PEN.fineAccentLine}
        cx={ME.x}
        cy={ME.y}
        r={ME.radius + 4}
        opacity={0}
      >
        <animate
          attributeName="opacity"
          {...shownBetween(AT.home, AT.home + 0.5, 0.15)}
        />
      </circle>
    </>
  );

  return (
    <>
      <MePersona centreX={ME.x} centreY={ME.y} radius={ME.radius} />
      {renderBookcase()}
      {renderGapOutline()}
      {playing && renderSpine()}
      {renderWayBack()}
      {renderInbox()}
      {playing && renderIdea()}
      {playing && renderPlane()}
      {playing ? renderPlayingCard() : renderPulledCard()}
      {playing && renderClaude()}
      {renderSearch()}
      {playing && renderComingBack()}
    </>
  );
};
