import {ClaudeIcon} from '../common/ClaudeIcon';
import {MePersona} from '../common/MePersona';
import {DRAWING_PEN} from '../common/drawingPen';
import {WorkbenchIcon} from '../common/WorkbenchIcon';
import {
  FORK_X,
  GATE_LEFT,
  GATE_RIGHT,
  HARNESS_BOTTOM,
  HARNESS_LEFT,
  HARNESS_RIGHT,
  HARNESS_TOP,
  HARNESS_X,
  JOIN_BUS_X,
  JOIN_RADIUS,
  JOIN_X,
  MIDDLE_Y,
  PROD_LEFT,
  PROD_X,
  REDO_PATH,
  REDO_TIP_Y,
  REDO_Y,
  SHIP_START,
  SPEC_ARROW_END,
  SPEC_ARROW_START,
} from './geometry';
import {DrawingLayer} from '../common/DrawingLayer';
import {MovingPart} from '../common/MovingPart';
import {
  LINEAR,
  type Point,
  type SceneKind,
  fadeMotion,
  isPlaying,
  switchMotion,
} from '../common/movingDrawing';
import {CASE_DRAWING_BOX, CASE_DRAWING_CANVAS} from '../constants';
import {GateLockParts} from './GateLockParts';
import {HarnessDashes} from './HarnessDashes';
import {GATES, MOMENTS, PEN} from './scene';
import {Signal} from './Signal';
import {TestGate} from './TestGate';
import {JOIN_RING, PROD_RING, gateRun, ringMoments} from './timeline';
import {Shape} from '../common/Shape';

interface SpecBoundAutonomySceneProps {
  kind: SceneKind;
}

/** The two spec items readable on the stele, each an ID and its behaviour */
const READABLE_ITEMS = [
  {id: 'ID-1', lines: ['Tap a card to', 'mark it done']},
  {id: 'ID-2', lines: ['A done card flies', 'into today’s ring']},
];
/** The two spec items shown only by lines, each line's right end */
const LINED_ITEMS = [
  {id: 'ID-3', lineEnds: [96, 76]},
  {id: 'ID-4', lineEnds: [88, 68]},
];
/** The stele's rows: where the first ID sits, and how far apart the IDs are */
const STELE_TEXT_LEFT = 24;
const FIRST_ID_Y = 118.4;
const ID_STEP = 46;
/** Under an ID, where its first text line sits, and its first stand-in line */
const TEXT_LINE_DROP = 13;
const STAND_IN_DROP = 10;
const LINE_STEP = 11.5;

const {
  inkArrives,
  joinRingLights,
  redoArrives,
  redoDeparts,
  roundOneDeparts,
  roundTwoDeparts,
  shipArrives,
  shipDeparts,
  playLength,
} = MOMENTS;
/** Where REDO's label sits, on the way back */
const REDO_LABEL_PLACE = {x: 269, y: 324.5, textAnchor: 'middle'} as const;

/** The points a signal turns at on its way through the gate on row `rowY` */
const gateWay = (rowY: number): Point[] => [
  {x: HARNESS_RIGHT, y: MIDDLE_Y},
  {x: FORK_X, y: MIDDLE_Y},
  {x: FORK_X, y: rowY},
  {x: GATE_LEFT, y: rowY},
  {x: GATE_RIGHT, y: rowY},
  {x: JOIN_BUS_X, y: rowY},
  {x: JOIN_BUS_X, y: MIDDLE_Y},
  {x: JOIN_X, y: MIDDLE_Y},
];
const REDO_WAY: Point[] = [
  {x: JOIN_X, y: MIDDLE_Y + JOIN_RADIUS},
  {x: JOIN_X, y: REDO_Y},
  {x: HARNESS_X, y: REDO_Y},
  {x: HARNESS_X, y: REDO_TIP_Y},
];
const SHIP_WAY: Point[] = [
  {x: SHIP_START, y: MIDDLE_Y},
  {x: PROD_X - 10, y: MIDDLE_Y},
];
const SPEC_WAY: Point[] = [
  {x: SPEC_ARROW_START, y: MIDDLE_Y},
  {x: SPEC_ARROW_END, y: MIDDLE_Y},
];

/** A light that is dark, then fades in, holds and fades out from `start` */
const lightUp = (start: number, steps: readonly number[]) =>
  fadeMotion(
    [0, 0, 1, 1, 0, 0],
    [0, ...ringMoments(start, steps), playLength],
    LINEAR,
  );
/** REDO is red from the join's red ring until the signal is back in the harness */
const redoTurnsRed = () =>
  switchMotion([joinRingLights, redoArrives], false, playLength);

/** The boxes the moving parts sit in, in the drawing's units */
const REDO_BOX = {
  x: HARNESS_X - 6,
  y: REDO_TIP_Y - 2,
  width: JOIN_X - HARNESS_X + 12,
  height: REDO_Y - REDO_TIP_Y + 6,
};
const REDO_LABEL_BOX = {x: 250, y: 314, width: 38, height: 14};
const JOIN_RING_BOX = {x: JOIN_X - 13, y: MIDDLE_Y - 13, width: 26, height: 26};
const PROD_RING_BOX = {
  x: PROD_LEFT - 6,
  y: MIDDLE_Y - 26,
  width: 52,
  height: 52,
};

/**
 * The Spec-Bound Autonomy drawing's picture: I write the spec
 * onto a stele; it goes into the harness, where Claude builds from it; the
 * build forks to four test gates in a column, each checking one spec item,
 * and they meet again at the join, so the build ships to prod, the Mars
 * Workbench app, only when every gate passes. One failing sends the build
 * back along REDO. Drawn either playing, as layers of still parts
 * with its moving parts laid between them, or as the still frame of the
 * first round failing, in one SVG.
 */
export const SpecBoundAutonomyScene = ({kind}: SpecBoundAutonomySceneProps) => {
  const playing = isPlaying(kind);

  /** A gate's two signals, one a round; the failing gate's first stays in it */
  const renderGateSignals = () =>
    GATES.flatMap(({name, rowY, failsFirstRound}) =>
      [roundOneDeparts, roundTwoDeparts].map(departs => {
        const {
          entersGate,
          leavesGate,
          reachesJoin,
          length,
          gateStart,
          gateEnd,
        } = gateRun(rowY, departs);
        const stops = failsFirstRound && departs === roundOneDeparts;
        const wayPoints = [
          {at: departs, share: 0},
          {at: entersGate, share: gateStart / length},
          {at: leavesGate, share: gateEnd / length},
          ...(stops ? [] : [{at: reachesJoin, share: 1}]),
        ];
        return (
          <Signal
            key={`${name}-${departs}`}
            way={gateWay(rowY)}
            wayPoints={wayPoints}
            flips={[departs, stops ? leavesGate : reachesJoin]}
            playLength={playLength}
          />
        );
      }),
    );

  const renderSignals = () => (
    <>
      <Signal
        way={SPEC_WAY}
        wayPoints={[{at: inkArrives, share: 1}]}
        flips={[inkArrives]}
        showsFirst
        playLength={playLength}
      />
      {renderGateSignals()}
      <Signal
        way={REDO_WAY}
        wayPoints={[
          {at: redoDeparts, share: 0},
          {at: redoArrives, share: 1},
        ]}
        flips={[redoDeparts, redoArrives]}
        playLength={playLength}
      />
      <Signal
        way={SHIP_WAY}
        wayPoints={[
          {at: shipDeparts, share: 0},
          {at: shipArrives, share: 1},
        ]}
        flips={[shipDeparts, shipArrives]}
        playLength={playLength}
      />
    </>
  );

  const wayBackHead = `M${HARNESS_X + 3.5} ${REDO_TIP_Y + 4.5}L${HARNESS_X} ${REDO_TIP_Y}L${HARNESS_X - 3.5} ${REDO_TIP_Y + 4.5}`;
  /** The way back to the harness, red while the build goes back, grey at rest */
  const renderWayBack = (red: boolean) =>
    red ? (
      <>
        <path className={PEN.redo} d={REDO_PATH} />
        <path className={DRAWING_PEN.fineAccentLine} d={wayBackHead} />
      </>
    ) : (
      <>
        <path className={PEN.quietRedo} d={REDO_PATH} />
        <path className={PEN.quietRedoHead} d={wayBackHead} />
      </>
    );
  const renderRedoLabel = (red: boolean) => (
    <text
      className={red ? PEN.redoLabel : PEN.quietRedoLabel}
      {...REDO_LABEL_PLACE}
    >
      REDO
    </text>
  );

  const renderStele = () => (
    <>
      <Shape
        as="path"
        pen={DRAWING_PEN.fineBox}
        d="M12 300L12 96Q12 70 62 70Q112 70 112 96L112 300Z"
      />
      <text className={PEN.specTitle} x={62} y={96.4} textAnchor="middle">
        SPEC
      </text>
      {READABLE_ITEMS.map(({id, lines}, index) => {
        const idY = FIRST_ID_Y + index * ID_STEP;
        return (
          <g key={id}>
            <text className={PEN.specId} x={STELE_TEXT_LEFT} y={idY}>
              {id}
            </text>
            {lines.map((line, lineIndex) => (
              <text
                key={line}
                className={PEN.specText}
                x={STELE_TEXT_LEFT}
                y={idY + TEXT_LINE_DROP + lineIndex * LINE_STEP}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
      {LINED_ITEMS.map(({id, lineEnds}, index) => {
        const idY = FIRST_ID_Y + (READABLE_ITEMS.length + index) * ID_STEP;
        return (
          <g key={id}>
            <text className={PEN.specId} x={STELE_TEXT_LEFT} y={idY}>
              {id}
            </text>
            {lineEnds.map((end, lineIndex) => {
              const lineY = idY + STAND_IN_DROP + lineIndex * LINE_STEP;
              return (
                <path
                  key={end}
                  className={DRAWING_PEN.quietLine}
                  d={`M${STELE_TEXT_LEFT} ${lineY}L${end} ${lineY}`}
                />
              );
            })}
          </g>
        );
      })}
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={6}
        y={300}
        width={112}
        height={8}
        rx={1.5}
      />
    </>
  );

  /** The harness's box and label; its dashed box and Claude sit over it */
  const renderHarnessBox = () => (
    <>
      <text
        className={DRAWING_PEN.label}
        x={HARNESS_X}
        y={150}
        textAnchor="middle"
      >
        HARNESS
      </text>
      <Shape
        as="rect"
        pen={DRAWING_PEN.fineBox}
        x={HARNESS_LEFT}
        y={HARNESS_TOP}
        width={HARNESS_RIGHT - HARNESS_LEFT}
        height={HARNESS_BOTTOM - HARNESS_TOP}
        rx={3}
      />
    </>
  );
  const renderStillDashes = () => (
    <Shape
      as="rect"
      pen={PEN.boundary}
      x={HARNESS_LEFT + 6}
      y={HARNESS_TOP + 6}
      width={48}
      height={48}
      rx={2}
    />
  );
  const renderClaude = () => (
    <ClaudeIcon left={HARNESS_LEFT + 10} top={HARNESS_TOP + 10} />
  );

  /** Each gate's line, whole in every frame: in from the fork, out to the join */
  const renderGateLines = () =>
    GATES.map(({name, rowY}) => (
      <g key={name}>
        <Shape
          as="path"
          pen={DRAWING_PEN.fineLine}
          d={`M${HARNESS_RIGHT} ${MIDDLE_Y}L${FORK_X} ${MIDDLE_Y}L${FORK_X} ${rowY}L${GATE_LEFT} ${rowY}`}
        />
        <Shape
          as="path"
          pen={DRAWING_PEN.fineLine}
          d={`M${GATE_RIGHT} ${rowY}L${JOIN_BUS_X} ${rowY}L${JOIN_BUS_X} ${MIDDLE_Y}L${JOIN_X - JOIN_RADIUS} ${MIDDLE_Y}`}
        />
      </g>
    ));

  const renderJoin = () => (
    <>
      <Shape
        as="circle"
        pen={DRAWING_PEN.fineBox}
        cx={JOIN_X}
        cy={MIDDLE_Y}
        r={JOIN_RADIUS}
      />
      <text
        className={DRAWING_PEN.ampersand}
        x={JOIN_X}
        y={MIDDLE_Y + 4.5}
        textAnchor="middle"
      >
        &amp;
      </text>
    </>
  );

  const renderProd = () => (
    <>
      <WorkbenchIcon left={PROD_LEFT} top={MIDDLE_Y - 20} />
      <text
        className={DRAWING_PEN.label}
        x={PROD_X}
        y={160}
        textAnchor="middle"
      >
        PROD
      </text>
    </>
  );

  /** What sits under the harness's dashed box: me and the stele, the lines, and the way back */
  const renderUnderneath = (redWayBack: boolean) => (
    <>
      {/* Me, writing the spec */}
      <MePersona centreX={62} centreY={28} radius={14} />
      <Shape as="path" pen={DRAWING_PEN.fineLine} d="M62 44L62 66" />
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d="M58.5 61.5L62 66L65.5 61.5"
      />
      <text className={DRAWING_PEN.label} x={70} y={58}>
        WRITE
      </text>
      {renderStele()}

      {/* The spec into the harness */}
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M${SPEC_ARROW_START} ${MIDDLE_Y}L${SPEC_ARROW_END} ${MIDDLE_Y}`}
      />
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M${SPEC_ARROW_END - 4.5} ${MIDDLE_Y + 3.5}L${SPEC_ARROW_END} ${MIDDLE_Y}L${SPEC_ARROW_END - 4.5} ${MIDDLE_Y - 3.5}`}
      />
      {renderHarnessBox()}

      {/* The fork to the gates, and the join */}
      <text className={DRAWING_PEN.label} x={284} y={80} textAnchor="middle">
        TESTS
      </text>
      {renderGateLines()}
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M${SHIP_START} ${MIDDLE_Y}L388 ${MIDDLE_Y}`}
      />
      <Shape
        as="path"
        pen={DRAWING_PEN.fineLine}
        d={`M383.5 ${MIDDLE_Y + 3.5}L388 ${MIDDLE_Y}L383.5 ${MIDDLE_Y - 3.5}`}
      />

      {/* The way back, from the join to the harness */}
      {renderWayBack(redWayBack)}
    </>
  );

  /** What the signals run under, so they go in and out of it: the gates, the join, the app and REDO's label */
  const renderOverhead = (redLabel: boolean) => (
    <>
      {GATES.map(gate => (
        <TestGate key={gate.name} gate={gate} kind={kind} />
      ))}
      {renderJoin()}
      {renderProd()}
      {/* REDO, on the way back */}
      <rect className={DRAWING_PEN.paper} {...REDO_LABEL_BOX} rx={3} />
      {renderRedoLabel(redLabel)}
    </>
  );

  /** The moving parts over the overhead layer: the locks and cross, the two rings, and REDO turning red */
  const renderLights = () => (
    <>
      {GATES.map(gate => (
        <GateLockParts key={gate.name} gate={gate} />
      ))}
      <MovingPart
        box={JOIN_RING_BOX}
        parent={CASE_DRAWING_BOX}
        motions={[lightUp(joinRingLights, JOIN_RING)]}
        playLength={playLength}
      >
        <circle className={PEN.ring} cx={JOIN_X} cy={MIDDLE_Y} r={10.5} />
      </MovingPart>
      <MovingPart
        box={PROD_RING_BOX}
        parent={CASE_DRAWING_BOX}
        motions={[lightUp(shipArrives, PROD_RING)]}
        playLength={playLength}
      >
        <rect
          className={PEN.shipRing}
          x={PROD_LEFT - 3.5}
          y={MIDDLE_Y - 23.5}
          width={47}
          height={47}
          rx={11.5}
        />
      </MovingPart>
      <MovingPart
        box={REDO_LABEL_BOX}
        parent={CASE_DRAWING_BOX}
        motions={[redoTurnsRed()]}
        playLength={playLength}
      >
        {renderRedoLabel(true)}
      </MovingPart>
    </>
  );

  // The still frame: the moment the first round fails and the build goes back
  if (!playing) {
    return (
      <>
        {renderUnderneath(true)}
        {renderStillDashes()}
        {renderClaude()}
        {renderOverhead(true)}
      </>
    );
  }

  return (
    <>
      <DrawingLayer canvas={CASE_DRAWING_CANVAS}>
        {renderUnderneath(false)}
      </DrawingLayer>
      <MovingPart
        box={REDO_BOX}
        parent={CASE_DRAWING_BOX}
        motions={[redoTurnsRed()]}
        playLength={playLength}
      >
        {renderWayBack(true)}
      </MovingPart>
      <HarnessDashes />
      <DrawingLayer canvas={CASE_DRAWING_CANVAS}>{renderClaude()}</DrawingLayer>
      {renderSignals()}
      <DrawingLayer canvas={CASE_DRAWING_CANVAS}>
        {renderOverhead(false)}
      </DrawingLayer>
      {renderLights()}
    </>
  );
};
