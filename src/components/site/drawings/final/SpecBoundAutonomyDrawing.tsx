import {ClaudeIcon} from '../common/ClaudeIcon';
import {MePersona} from '../common/MePersona';
import {SKETCH} from '../common/sketchStyles';
import {WorkbenchIcon} from '../common/WorkbenchIcon';
import {CASE_DRAWING_CANVAS} from '../constants';
import {DrawingFrame} from '../DrawingFrame';
import type {DrawingProps} from '../drawingProps';

/** What this drawing adds to the sketch pen */
const PEN = {
  /** The stele, the harness, a gate, the join: the card's paper with a fine outline */
  box: 'fill-card stroke-ink-soft stroke-[0.9]',
  /** The harness's inner boundary */
  boundary:
    'fill-none stroke-ink-soft stroke-[0.9] [stroke-linecap:round] [stroke-dasharray:3_4]',
  /** The short dark mark that starts each of the spec's rows */
  idTick: 'fill-none stroke-ink stroke-[1.6] [stroke-linecap:round]',
  /** A spec item's ID, carved on the stele */
  specId: 'fill-ink font-mono text-[8.5px] font-medium tracking-[0.04em]',
  /** A spec item's behaviour, under its ID */
  specText: 'fill-ink-soft font-sans text-[9.5px]',
  /** The red marks: the cross on the gate that fails, and the head of the way back */
  redMark: 'fill-none stroke-accent stroke-[1.2] [stroke-linecap:round]',
  /** The way back to the harness, dashed */
  redo: 'fill-none stroke-accent stroke-[0.9] [stroke-linecap:round] [stroke-dasharray:2_3]',
};

/** The row the harness, the join and prod sit on */
const MIDDLE_Y = 189;
/** The harness's centre, and the join's */
const HARNESS_X = 200;
const JOIN_X = 354;
/** Where the fork and the join run down, beside the gates */
const FORK_X = 246;
const JOIN_BUS_X = 340;
/** The gates' left edge, their size and where their lock sits */
const GATE_LEFT = 260;
const GATE_WIDTH = 64;
const GATE_HEIGHT = 24;
const LOCK_LEFT = 308;

/** The two spec items readable on the stele, each an ID and its behaviour */
const SPEC_ITEMS = [
  {id: 'BD-1', lines: ['Tap a card to', 'mark it done'], top: 104},
  {id: 'BD-2', lines: ['A done card flies', 'into today’s ring'], top: 152},
];
/** The rest of the spec, as rows: where each sits and where it ends */
const SPEC_ROWS = [
  {rowY: 204, end: 120},
  {rowY: 222, end: 104},
  {rowY: 240, end: 130},
  {rowY: 258, end: 96},
  {rowY: 276, end: 114},
];

/** A test layer's gate: its name, the row it sits on, and whether it fails */
interface Gate {
  name: string;
  rowY: number;
  fails: boolean;
}

/** The test layers, side by side from top to bottom; INT fails */
const GATES: readonly Gate[] = [
  {name: 'UNIT', rowY: 105, fails: false},
  {name: 'COMP', rowY: 161, fails: false},
  {name: 'INT', rowY: 217, fails: true},
  {name: 'E2E', rowY: 273, fails: false},
];
const FIRST_GATE_Y = GATES[0].rowY;
const LAST_GATE_Y = GATES[GATES.length - 1].rowY;

/** The way back from the join to the harness runs along this row, at the bottom */
const REDO_Y = 321;

/**
 * Engineering case 1, Spec-Bound Autonomy: I write the spec onto a stele, two
 * of its items readable; it goes into the harness, where Claude works. The
 * harness forks to four test layers that run side by side, and they join so
 * the build reaches prod, the Mars Workbench app, only when every one passes.
 * One fails, and a red line runs from the join back to the harness to redo.
 * Drawn on the case drawing canvas in the theme's variables, so it follows the
 * theme; the two app icons keep their own colours in both themes.
 */
export const SpecBoundAutonomyDrawing = ({label}: DrawingProps) => {
  const renderGate = ({name, rowY, fails}: Gate) => (
    <g key={name}>
      <path
        className={SKETCH.fineLine}
        d={`M${FORK_X} ${rowY}L${GATE_LEFT} ${rowY}`}
      />
      <rect
        className={PEN.box}
        x={GATE_LEFT}
        y={rowY - GATE_HEIGHT / 2}
        width={GATE_WIDTH}
        height={GATE_HEIGHT}
        rx={2}
      />
      <text className={SKETCH.label} x={GATE_LEFT + 8} y={rowY + 3.5}>
        {name}
      </text>
      {/* Its lock: the shackle, then the body */}
      <path
        className={SKETCH.fineLine}
        d={`M${LOCK_LEFT + 1.8} ${rowY - 2}L${LOCK_LEFT + 1.8} ${rowY - 4.5}A2.2 2.2 0 0 1 ${LOCK_LEFT + 6.2} ${rowY - 4.5}L${LOCK_LEFT + 6.2} ${rowY - 2}`}
      />
      <rect
        className={PEN.box}
        x={LOCK_LEFT}
        y={rowY - 2}
        width={8}
        height={6}
        rx={1}
      />
      {fails ? (
        <>
          <path className={SKETCH.fineLine} d={`M324 ${rowY}L328 ${rowY}`} />
          <path
            className={PEN.redMark}
            d={`M331 ${rowY - 3}L337 ${rowY + 3}M337 ${rowY - 3}L331 ${rowY + 3}`}
          />
        </>
      ) : (
        <path
          className={SKETCH.fineLine}
          d={`M324 ${rowY}L${JOIN_BUS_X} ${rowY}`}
        />
      )}
    </g>
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      {/* Me, writing the spec */}
      <MePersona centreX={82} centreY={28} radius={14} />
      <path
        className={SKETCH.fineLine}
        d="M82 44L82 66M78.5 61L82 66L85.5 61"
      />
      <text className={SKETCH.label} x={90} y={58}>
        WRITE
      </text>

      {/* The stele: two of the spec's items readable, the rest as rows */}
      <path
        className={PEN.box}
        d="M22 300L22 96Q22 70 82 70Q142 70 142 96L142 300Z"
      />
      {SPEC_ITEMS.map(({id, lines, top}) => (
        <g key={id}>
          <text className={PEN.specId} x={34} y={top}>
            {id}
          </text>
          {lines.map((line, index) => (
            <text
              key={line}
              className={PEN.specText}
              x={34}
              y={top + 13 + index * 11.5}
            >
              {line}
            </text>
          ))}
        </g>
      ))}
      {SPEC_ROWS.map(({rowY, end}) => (
        <g key={rowY}>
          <path className={PEN.idTick} d={`M34 ${rowY}L39 ${rowY}`} />
          <path className={SKETCH.quietLine} d={`M43 ${rowY}L${end} ${rowY}`} />
        </g>
      ))}
      <rect
        className={PEN.box}
        x={16}
        y={300}
        width={132}
        height={8}
        rx={1.5}
      />
      <text className={SKETCH.label} x={82} y={324.5} textAnchor="middle">
        SPEC
      </text>

      {/* The spec into the harness */}
      <path
        className={SKETCH.fineLine}
        d={`M148 ${MIDDLE_Y}L162 ${MIDDLE_Y}M157.5 ${MIDDLE_Y - 3.5}L162 ${MIDDLE_Y}L157.5 ${MIDDLE_Y + 3.5}`}
      />

      {/* The harness: a frame with a dashed boundary inside, Claude within */}
      <text className={SKETCH.label} x={HARNESS_X} y={146} textAnchor="middle">
        HARNESS
      </text>
      <rect
        className={PEN.box}
        x={HARNESS_X - 34}
        y={MIDDLE_Y - 34}
        width={68}
        height={68}
        rx={3}
      />
      <rect
        className={PEN.boundary}
        x={HARNESS_X - 28}
        y={MIDDLE_Y - 28}
        width={56}
        height={56}
        rx={2}
      />
      <ClaudeIcon left={HARNESS_X - 20} top={MIDDLE_Y - 20} />

      {/* The fork: the build goes to every test layer at once */}
      <text className={SKETCH.label} x={292} y={80} textAnchor="middle">
        TESTS
      </text>
      <path
        className={SKETCH.fineLine}
        d={`M${HARNESS_X + 34} ${MIDDLE_Y}L${FORK_X} ${MIDDLE_Y}M${FORK_X} ${FIRST_GATE_Y}L${FORK_X} ${LAST_GATE_Y}`}
      />
      {GATES.map(renderGate)}

      {/* The join: only when every gate passes does the build go on */}
      <path
        className={SKETCH.fineLine}
        d={`M${JOIN_BUS_X} ${FIRST_GATE_Y}L${JOIN_BUS_X} ${LAST_GATE_Y}M${JOIN_BUS_X} ${MIDDLE_Y}L${JOIN_X - 8} ${MIDDLE_Y}`}
      />
      <circle className={PEN.box} cx={JOIN_X} cy={MIDDLE_Y} r={8} />
      <text
        className={SKETCH.ampersand}
        x={JOIN_X}
        y={MIDDLE_Y + 4.5}
        textAnchor="middle"
      >
        &amp;
      </text>

      {/* Pass: on to prod, the Mars Workbench app */}
      <path
        className={SKETCH.fineLine}
        d={`M${JOIN_X + 8} ${MIDDLE_Y}L378 ${MIDDLE_Y}M374 ${MIDDLE_Y - 3.5}L378 ${MIDDLE_Y}L374 ${MIDDLE_Y + 3.5}`}
      />
      <text className={SKETCH.label} x={404} y={160} textAnchor="middle">
        PROD
      </text>
      <WorkbenchIcon left={384} top={MIDDLE_Y - 20} />

      {/* Fail: one red gate sends the build back from the join to the harness */}
      <path
        className={PEN.redo}
        d={`M${JOIN_X} ${MIDDLE_Y + 8}L${JOIN_X} ${REDO_Y}L${HARNESS_X} ${REDO_Y}L${HARNESS_X} ${MIDDLE_Y + 40}`}
      />
      <path
        className={PEN.redMark}
        d={`M${HARNESS_X - 4} ${MIDDLE_Y + 45}L${HARNESS_X} ${MIDDLE_Y + 39}L${HARNESS_X + 4} ${MIDDLE_Y + 45}`}
      />
      <rect
        className={SKETCH.paper}
        x={258}
        y={314}
        width={38}
        height={14}
        rx={3}
      />
      <text className={SKETCH.label} x={277} y={324.5} textAnchor="middle">
        REDO
      </text>
    </DrawingFrame>
  );
};
