import {DRAWING_PEN} from './common/drawingPen';
import {firmPen} from './common/firmLine';
import {Shape} from './common/Shape';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the drawing pen */
const PEN = {
  /** A stretch of the timeline: the card's paper in a firm line */
  stretch: firmPen('fill-card stroke-line', 1.2, '[stroke-linejoin:round]'),
  /** One of the steps, finer */
  step: firmPen('fill-card stroke-line', 1, '[stroke-linejoin:round]'),
  bracket:
    'fill-none stroke-ink-soft stroke-[1.3] [stroke-linecap:round] [stroke-linejoin:round]',
  /** The two strokes that cut the timeline */
  cut: 'fill-none stroke-ink-faint stroke-[1.2] [stroke-linecap:round]',
  /** The dotted lines that open the rest into its steps */
  opening:
    'fill-none stroke-ink-faint stroke-[0.9] [stroke-linecap:round] [stroke-dasharray:2_3.5]',
  /** How many days a stretch took */
  days: 'fill-ink font-sans text-[14px] font-semibold',
  /** The words in the design's stretch, its name bolder */
  design: 'fill-ink-soft font-sans text-[14px]',
  name: 'fill-ink font-semibold',
  /** The name of the short stretch */
  rest: 'fill-ink font-sans text-[12px] font-semibold',
};

/** Wide and low, as a timeline is */
const CANVAS = {width: 444, height: 190};

/** Where a box on the timeline starts, and how long it is */
interface Stretch {
  left: number;
  width: number;
}

/** A day's length on the timeline */
const DAY = 56;
/** The two stretches: design's five days, and the rest's 28 hours or so, a cut between them for the week that passed */
const BAR = {top: 62, height: 38};
const DESIGN = {left: 24, width: 5 * DAY};
const DESIGN_RIGHT = DESIGN.left + DESIGN.width;
const REST = {left: DESIGN_RIGHT + 26, width: 1.17 * DAY};

/** The days over each stretch, and the bracket under them */
const DAYS_Y = 30;
const BRACKET = {tip: 38, middle: 46, foot: 54, curve: 6};

/** The rest's steps, opened out under it */
const STEP_TOP = 134;
const STEPS: readonly (Stretch & {name: string})[] = [
  {name: 'Write spec', left: 24, width: 91},
  {name: 'Implement spec', left: 121, width: 104},
  {name: 'Review', left: 231, width: 90},
  {name: 'Verify', left: 327, width: 93},
];

const middleOf = ({left, width}: Stretch) => left + width / 2;

/** A curly bracket over a stretch, its tip up */
const bracketPath = (stretch: Stretch) => {
  const {left, width} = stretch;
  const {tip, middle, foot, curve} = BRACKET;
  const right = left + width;
  const center = middleOf(stretch);
  return `M${left} ${foot}Q${left} ${middle} ${left + curve} ${middle}H${center - curve}Q${center} ${middle} ${center} ${tip}Q${center} ${middle} ${center + curve} ${middle}H${right - curve}Q${right} ${middle} ${right} ${foot}`;
};

/**
 * How long one feature took, to scale: five days of design, then about a day
 * for everything after it, whose four steps open out below. Drawn in the
 * theme's variables.
 */
export const FeatureTimelineDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...CANVAS}>
    <text
      className={PEN.days}
      x={middleOf(DESIGN)}
      y={DAYS_Y}
      textAnchor="middle"
    >
      5 days
    </text>
    <path className={PEN.bracket} d={bracketPath(DESIGN)} />
    <Shape
      as="rect"
      pen={PEN.stretch}
      x={DESIGN.left}
      y={BAR.top}
      width={DESIGN.width}
      height={BAR.height}
      rx={4}
    />
    <rect
      className={DRAWING_PEN.wash}
      x={DESIGN.left + 3}
      y={BAR.top + 3}
      width={DESIGN.width - 6}
      height={BAR.height - 6}
      rx={2}
    />
    <text
      className={PEN.design}
      x={middleOf(DESIGN)}
      y={BAR.top + 24}
      textAnchor="middle"
    >
      <tspan className={PEN.name}>Design</tspan> · 37 rounds
    </text>

    <path
      className={PEN.cut}
      d={`M${DESIGN_RIGHT + 9} ${BAR.top + 28}l4 -18M${DESIGN_RIGHT + 15} ${BAR.top + 28}l4 -18`}
    />

    <text
      className={PEN.days}
      x={middleOf(REST)}
      y={DAYS_Y}
      textAnchor="middle"
    >
      ~1 day
    </text>
    <path className={PEN.bracket} d={bracketPath(REST)} />
    <Shape
      as="rect"
      pen={PEN.stretch}
      x={REST.left}
      y={BAR.top}
      width={REST.width}
      height={BAR.height}
      rx={4}
    />
    <text
      className={PEN.rest}
      x={middleOf(REST)}
      y={BAR.top + 23}
      textAnchor="middle"
    >
      The rest
    </text>

    <path
      className={PEN.opening}
      d={`M${REST.left} ${BAR.top + 44}L24 132M${REST.left + REST.width} ${BAR.top + 44}L420 132`}
    />
    {STEPS.map(({name, left, width}) => (
      <g key={name}>
        <Shape
          as="rect"
          pen={PEN.step}
          x={left}
          y={STEP_TOP}
          width={width}
          height={BAR.height}
          rx={4}
        />
        <text
          className={DRAWING_PEN.word}
          x={middleOf({left, width})}
          y={STEP_TOP + 23}
          textAnchor="middle"
        >
          {name}
        </text>
      </g>
    ))}
  </DrawingFrame>
);
