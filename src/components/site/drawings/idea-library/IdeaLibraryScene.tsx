import {ClaudeIcon} from '../common/ClaudeIcon';
import {DrawingLayer} from '../common/DrawingLayer';
import {GlowDot} from '../common/GlowDot';
import {MePersona} from '../common/MePersona';
import {MovingGroup} from '../common/MovingGroup';
import {MovingPart} from '../common/MovingPart';
import {WipeReveal} from '../common/WipeReveal';
import {
  type Box,
  type Point,
  type SceneKind,
  curveMotion,
  fadeMotion,
  isPlaying,
  moveMotion,
  switchMotion,
} from '../common/movingDrawing';
import {DRAWING_PEN} from '../common/drawingPen';
import {CASE_DRAWING_BOX, CASE_DRAWING_CANVAS} from '../constants';
import {CardFace} from './CardFace';
import {FoldingPlane} from './FoldingPlane';
import {
  CARD_PLACES,
  CASE,
  CASE_LABEL_Y,
  CLAUDE_AT_DESK,
  CLAUDE_AT_SPINE,
  CLAUDE_SIZE,
  COLUMN_X,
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
  WAY_BACK_CURVE,
  bookLeft,
} from './geometry';
import {PEN} from './pen';
import {PlayingCard} from './PlayingCard';
import {AT, PLAY_LENGTH, shownBetween} from './timeline';
import {Shape} from '../common/Shape';

interface IdeaLibrarySceneProps {
  kind: SceneKind;
}

/** The drawing's words */
const LIBRARY_LABEL = 'IDEAS LIBRARY';
const INBOX_LABEL = 'INBOX';
const QUERY = 'paper planes';

/** The idea's four rays */
const RAYS = 'M0 -9V-13M0 9V13M-9 0H-13M9 0H13';

/** The spine's red tag, on its top edge */
const SPINE_TAG = {inset: 3, width: 8, height: 6};

/** How wide the search box's words are once typed, and where they start */
const QUERY_WIDTH = 70;
const QUERY_LEFT = COLUMN_X - 29;
const QUERY_BASELINE = 302.5;

/** Room round a moving part's shapes for their halo and their glow */
const MARGIN = 4;

/** A box `margin` bigger than `box` on every side */
const grown = ({x, y, width, height}: Box, margin = MARGIN): Box => ({
  x: x - margin,
  y: y - margin,
  width: width + margin * 2,
  height: height + margin * 2,
});
/** A square box `reach` from `centre` on every side */
const around = ({x, y}: Point, reach: number): Box => ({
  x: x - reach,
  y: y - reach,
  width: reach * 2,
  height: reach * 2,
});

/** Where the moving parts sit, in the drawing's units */
const SPINE_BOX = {
  x: SPINE.left,
  y: SPINE.top,
  width: SPINE.width,
  height: SPINE.height,
};
const FOUND_BOX = {
  x: SPINE.left - FOUND_OUTLINE.side,
  y: SPINE.top - FOUND_OUTLINE.above,
  width: SPINE.width + FOUND_OUTLINE.side * 2,
  height: SPINE.height + FOUND_OUTLINE.above + FOUND_OUTLINE.below,
};
const [[WAY_BACK_START, , , WAY_BACK_END]] = WAY_BACK_CURVE;
const WAY_BACK_BOX = grown({
  x: WAY_BACK_END.x,
  y: WAY_BACK_START.y,
  width: WAY_BACK_START.x - WAY_BACK_END.x,
  height: WAY_BACK_END.y - WAY_BACK_START.y,
});
const INBOX_BOX = grown({
  x: INBOX.x - INBOX.mouthHalfWidth,
  y: INBOX.top,
  width: INBOX.mouthHalfWidth * 2,
  height: INBOX.bottom - INBOX.top,
});
const IDEA_BOX = around(SPARK, 16);
const CLAUDE_BOX = grown({
  ...CLAUDE_AT_DESK,
  width: CLAUDE_SIZE,
  height: CLAUDE_SIZE,
});
const SEARCH_BOX = grown({
  x: SEARCH.left,
  y: SEARCH.top,
  width: SEARCH.width,
  height: SEARCH.height,
});
const QUERY_WINDOW = {
  x: QUERY_LEFT - 1,
  y: SEARCH.top,
  width: QUERY_WIDTH,
  height: SEARCH.height,
};
const HOME_RING_BOX = around(ME, ME.radius + 8);

/** Books standing side by side on a shelf, in quiet lines: every third one washed, its gap left empty */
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
 * The Ideas Library drawing's picture: an idea pops up over my head, folds
 * into a paper plane and flies into the inbox; Claude takes the card out
 * onto the desk, numbers it, tags it and files it on the bookcase; when I
 * search for it, it is pulled out and comes back to me. Drawn either
 * playing, its still parts in a layer with its moving parts laid over them,
 * or as the round's last frame, still, in one SVG.
 */
export const IdeaLibraryScene = ({kind}: IdeaLibrarySceneProps) => {
  const renderBookcase = () => (
    <>
      <text className={DRAWING_PEN.label} x={CASE.left} y={CASE_LABEL_Y}>
        {LIBRARY_LABEL}
      </text>
      {SHELVES.map(shelf => (
        <g key={shelf.bottom}>{renderShelf(shelf)}</g>
      ))}
      {/* The case and its shelves over the books, so their halo shows where the books stand */}
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M${CASE.left} ${CASE.top}H${CASE.right}M${CASE.left} ${CASE.top}V${CASE.bottom}M${CASE.right} ${CASE.top}V${CASE.bottom}`}
      />
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M${CASE.left} ${CASE.middle}H${CASE.right}M${CASE.left} ${CASE.bottom}H${CASE.right}`}
      />
    </>
  );

  /** The gap's dashed outline, once the card is pulled out of it */
  const renderGapOutline = () => (
    <rect className={PEN.gapOutline} {...SPINE_BOX} />
  );

  /** The faint dashed line from the pulled-out card back to me */
  const renderWayBack = () => <path className={PEN.wayBack} d={WAY_BACK} />;

  const renderInboxFront = () => (
    <Shape as="path" pen={DRAWING_PEN.fineBox} d={INBOX_FRONT} />
  );
  const renderInboxBack = () => (
    <>
      <path className={DRAWING_PEN.quietLine} d={INBOX_BACK} />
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

  /** The search box under me, and the words typed into it */
  const renderSearchBox = () => (
    <>
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={SEARCH.left}
        y={SEARCH.top}
        width={SEARCH.width}
        height={SEARCH.height}
        rx={SEARCH.height / 2}
      />
      <Shape
        as="circle"
        pen={DRAWING_PEN.fineLine}
        cx={SEARCH.left + 13}
        cy={SEARCH.top + 9}
        r={3.6}
      />
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M${SEARCH.left + 15.6} ${SEARCH.top + 11.6}L${SEARCH.left + 18} ${SEARCH.top + 14}`}
      />
    </>
  );
  const renderQuery = () => (
    <text className={PEN.query} x={QUERY_LEFT} y={QUERY_BASELINE}>
      {QUERY}
    </text>
  );

  /** The round's last frame: the card pulled out at a slant, the gap outlined, the way back and the search */
  if (!isPlaying(kind)) {
    return (
      <>
        <MePersona centreX={ME.x} centreY={ME.y} radius={ME.radius} />
        {renderBookcase()}
        {renderGapOutline()}
        {renderWayBack()}
        {renderInboxBack()}
        {renderInboxFront()}
        <g
          transform={`translate(${CARD_PLACES.pulled.x} ${CARD_PLACES.pulled.y}) rotate(${PULLED_TILT})`}
        >
          <CardFace written />
        </g>
        {renderSearchBox()}
        {renderQuery()}
      </>
    );
  }

  /** A part that only fades in and out over the canvas */
  const renderFading = (
    box: Box,
    motion: ReturnType<typeof fadeMotion>,
    shapes: React.ReactNode,
  ) => (
    <MovingPart
      box={box}
      parent={CASE_DRAWING_BOX}
      motions={[motion]}
      playLength={PLAY_LENGTH}
    >
      {shapes}
    </MovingPart>
  );

  /** The filed spine with its red tag, and the red outline that lights when it is found */
  const renderSpine = () => (
    <>
      {renderFading(
        grown({
          ...SPINE_BOX,
          y: SPINE.top - SPINE_TAG.height,
          height: SPINE.height + SPINE_TAG.height,
        }),
        fadeMotion(
          [0, 0, 1, 1, 0, 0],
          [0, AT.filed, AT.filed + 0.1, AT.pull, AT.pull + 0.05, PLAY_LENGTH],
        ),
        <>
          <Shape as="rect" pen={DRAWING_PEN.fineBox} {...SPINE_BOX} />
          <rect
            className={DRAWING_PEN.accent}
            x={SPINE.left + SPINE_TAG.inset}
            y={SPINE.top - SPINE_TAG.height}
            width={SPINE_TAG.width}
            height={SPINE_TAG.height}
          />
        </>,
      )}
      {renderFading(
        grown(FOUND_BOX),
        shownBetween(AT.found, AT.pull, 0.15),
        <rect
          className={PEN.foundOutline}
          {...FOUND_BOX}
          rx={FOUND_OUTLINE.radius}
        />,
      )}
    </>
  );

  /** The idea over my head: a red dot that pops up, with four short rays */
  const renderIdea = () => {
    const pops = moveMotion(
      [0, 0, 1.3, 1, 1, 0, 0].map(scale => ({scaleX: scale, scaleY: scale})),
      [
        0,
        AT.ideaPops,
        AT.ideaPeaks,
        AT.ideaSettles,
        AT.ideaShrinks,
        AT.ideaGone,
        PLAY_LENGTH,
      ],
    );
    const atSpark = `translate(${SPARK.x} ${SPARK.y})`;
    return (
      <>
        <MovingPart
          box={IDEA_BOX}
          parent={CASE_DRAWING_BOX}
          origin={SPARK}
          motions={[pops]}
          playLength={PLAY_LENGTH}
        >
          <g transform={atSpark}>
            <GlowDot dotPen={PEN.idea} glowPen={PEN.ideaGlow} />
          </g>
        </MovingPart>
        <MovingPart
          box={IDEA_BOX}
          parent={CASE_DRAWING_BOX}
          origin={SPARK}
          motions={[pops, shownBetween(AT.raysShow, AT.raysGo, 0.15)]}
          playLength={PLAY_LENGTH}
        >
          <path
            className={DRAWING_PEN.fineAccentLine}
            transform={atSpark}
            d={RAYS}
          />
        </MovingPart>
      </>
    );
  };

  /** Claude, by the desk while it writes on the card, then by the spine */
  const renderClaude = () => (
    <MovingPart
      box={CLAUDE_BOX}
      parent={CASE_DRAWING_BOX}
      motions={[
        fadeMotion(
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
        ),
        moveMotion(
          [
            {x: 0, y: 0},
            {x: 0, y: 0},
            {
              x: CLAUDE_AT_SPINE.x - CLAUDE_AT_DESK.x,
              y: CLAUDE_AT_SPINE.y - CLAUDE_AT_DESK.y,
            },
            {
              x: CLAUDE_AT_SPINE.x - CLAUDE_AT_DESK.x,
              y: CLAUDE_AT_SPINE.y - CLAUDE_AT_DESK.y,
            },
          ],
          [0, AT.file, AT.filed, PLAY_LENGTH],
        ),
      ]}
      playLength={PLAY_LENGTH}
    >
      <ClaudeIcon
        left={CLAUDE_AT_DESK.x}
        top={CLAUDE_AT_DESK.y}
        size={CLAUDE_SIZE}
      />
    </MovingPart>
  );

  /** The search box showing under me, with paper planes typed into it */
  const renderSearch = () => (
    <MovingGroup
      box={SEARCH_BOX}
      parent={CASE_DRAWING_BOX}
      motions={[shownBetween(AT.query)]}
      playLength={PLAY_LENGTH}
    >
      <MovingPart box={SEARCH_BOX} parent={SEARCH_BOX} playLength={PLAY_LENGTH}>
        {renderSearchBox()}
      </MovingPart>
      <WipeReveal
        box={QUERY_WINDOW}
        parent={SEARCH_BOX}
        from={AT.query + 0.2}
        to={AT.query + 1}
        playLength={PLAY_LENGTH}
      >
        {renderQuery()}
      </WipeReveal>
    </MovingGroup>
  );

  /** The red dot that runs from the card back to me, and the red ring that lights around me */
  const renderComingBack = () => (
    <>
      <MovingPart
        box={around(WAY_BACK_START, 10)}
        parent={CASE_DRAWING_BOX}
        motions={[
          shownBetween(AT.pulled, AT.home, 0.1),
          curveMotion(WAY_BACK_CURVE, AT.pulled, AT.home, PLAY_LENGTH, false),
        ]}
        playLength={PLAY_LENGTH}
      >
        <g transform={`translate(${WAY_BACK_START.x} ${WAY_BACK_START.y})`}>
          <GlowDot dotPen={PEN.idea} glowPen={PEN.ideaGlow} />
        </g>
      </MovingPart>
      {renderFading(
        HOME_RING_BOX,
        shownBetween(AT.home, AT.home + 0.5, 0.15),
        <circle
          className={DRAWING_PEN.fineAccentLine}
          cx={ME.x}
          cy={ME.y}
          r={ME.radius + 4}
        />,
      )}
    </>
  );

  return (
    <>
      <DrawingLayer canvas={CASE_DRAWING_CANVAS}>
        <MePersona centreX={ME.x} centreY={ME.y} radius={ME.radius} />
        {renderBookcase()}
        {renderInboxBack()}
      </DrawingLayer>
      {renderFading(
        grown(SPINE_BOX),
        shownBetween(AT.pull + 0.05),
        renderGapOutline(),
      )}
      {renderSpine()}
      {renderFading(
        WAY_BACK_BOX,
        shownBetween(AT.pulled + 0.1),
        renderWayBack(),
      )}
      {/* The tray's front: under the card once it is out of the tray, over it until then, so its lower part hides behind the front */}
      {renderFading(
        INBOX_BOX,
        switchMotion([AT.out], false, PLAY_LENGTH),
        renderInboxFront(),
      )}
      {renderIdea()}
      <FoldingPlane />
      <PlayingCard />
      {renderFading(
        INBOX_BOX,
        switchMotion([AT.out], true, PLAY_LENGTH),
        renderInboxFront(),
      )}
      {renderClaude()}
      {renderSearch()}
      {renderComingBack()}
    </>
  );
};
