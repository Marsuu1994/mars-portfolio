import {ClaudeIcon} from './common/ClaudeIcon';
import {MePersona} from './common/MePersona';
import {DRAWING_PEN} from './common/drawingPen';
import {WorkbenchIcon} from './common/WorkbenchIcon';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';
import {firmPen} from './common/firmLine';
import {Shape} from './common/Shape';

/**
 * What this drawing adds to the drawing pen: the hats and the dotted threads.
 */
const PEN = {
  /** A hat, filled with the wash and outlined with the edges' line */
  hat: firmPen('fill-wash stroke-line', 0.9, '[stroke-linejoin:round]'),
  /** A hat's seams, brim and band */
  seam: firmPen(
    'fill-none stroke-line',
    0.6,
    '[stroke-linecap:round] [stroke-linejoin:round]',
  ),
};

/** The pain points: red dots clustered on the loop's left */
const PAIN_POINTS = [
  {x: 156, y: 252.5, radius: 4.2},
  {x: 162.8, y: 255.5, radius: 3.6},
  {x: 150, y: 256.3, radius: 3.4},
  {x: 159, y: 246.5, radius: 3},
  {x: 153, y: 247.3, radius: 2.6},
  {x: 165.8, y: 249.5, radius: 2.4},
];

/** The new idea: two indigo sparks on the loop's right */
const NEW_IDEA_SPARKS = [
  'M285 247.1Q286.2 252.3 291.4 253.5Q286.2 254.7 285 259.9Q283.8 254.7 278.6 253.5Q283.8 252.3 285 247.1Z',
  'M294 243.3Q294.6 245.9 297.2 246.5Q294.6 247.1 294 249.7Q293.4 247.1 290.8 246.5Q293.4 245.9 294 243.3Z',
];

/** The user's hat: a baseball cap, its crown and its bill */
const CAP_OUTLINES = [
  'M22.8 168.5C22.8 155.5 30.6 147.7 41 147.7C51.4 147.7 56.6 156.8 56.6 168.5Z',
  'M54 166.6C61.8 165.3 69.6 166.6 76.1 169.8C69.6 172.4 59.2 172.4 54 170.4Z',
];
const CAP_SEAMS = [
  'M39.7 147.7C35.8 155.5 35.1 162 36.5 168.5',
  'M48.8 149.7C46.2 156.8 46.2 163.3 47.5 168.5',
  'M24.8 163.3C33.2 164.6 46.2 164.6 56 163.3',
];

/** The builder's hat: a hard hat, its dome and its brim */
const HARD_HAT_OUTLINES = [
  'M384.1 167.2C384.1 152.9 393.2 144.4 402.3 144.4C412.7 144.4 419.2 152.9 419.2 167.2Z',
  'M371.1 169.2C376.3 166.6 381.5 166.6 384.1 167.2L419.2 167.2C422.4 167.2 423.8 168.5 423.8 170.4L377.6 171.1C374.4 171.1 371.8 170.4 371.1 169.2Z',
];
const HARD_HAT_SEAMS = [
  'M389.9 166.6C389.9 155.5 396.4 148.3 403.6 148.3C410.8 148.3 414.6 154.8 414.6 166.6',
  'M394.5 146.1C397.1 144.8 404.9 144.8 408.8 146.4',
  'M386.7 162L391.2 162',
];

/**
 * Design case 1, Autobiographical Agentic Workflow: a triangle of me, the
 * Mars Workbench app and Claude, cut down the middle into my user half and
 * my builder half. I use the app daily and instruct Claude, Claude ships a
 * new iteration, and below me a loop of reflecting and observing turns pain
 * points and new ideas into the next instruction. Drawn on a 444 by 333
 * page in the theme's variables, so it follows the theme; the two app icons
 * keep their own colours in both themes.
 */
export const AgenticWorkflowDrawing = ({label}: DrawingProps) => (
  <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
    {/* The user half of the triangle, washed, and the divider between the halves */}
    <path className={DRAWING_PEN.wash} d="M222 34.5L126 34.5L222 167.5Z" />
    <path
      className={`${DRAWING_PEN.quietLine} ${DRAWING_PEN.dashed}`}
      d="M222 25.5L222 309.5"
    />

    {/* The app to me: daily use */}
    <Shape as="path" pen={DRAWING_PEN.fineLine} d="M142.4 57.2L206.8 146.4" />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M201.3 144L206.8 146.4L206.2 140.4"
    />
    <text className={DRAWING_PEN.label} x={162} y={133.5} textAnchor="end">
      DAILY USE
    </text>

    {/* Claude to the app: a new iteration */}
    <Shape as="path" pen={DRAWING_PEN.fineLine} d="M294 34.5L150 34.5" />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M155.2 31.5L150 34.5L155.2 37.5"
    />
    <rect
      className={DRAWING_PEN.paper}
      x={175.8}
      y={6.5}
      width={92.5}
      height={14}
      rx={3}
    />
    <text className={DRAWING_PEN.label} x={222} y={16.5} textAnchor="middle">
      NEW ITERATION
    </text>

    {/* Below me, the loop back to me: reflect & observe */}
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M197.3 212.6A66 43 0 1 0 246.7 212.6"
    />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M252.6 211.2L246.7 212.6L250.9 217"
    />
    <rect
      className={DRAWING_PEN.paper}
      x={211.5}
      y={196.5}
      width={21}
      height={14}
      rx={3}
    />
    <text className={DRAWING_PEN.label} x={222} y={206.5} textAnchor="middle">
      ME
    </text>
    <text className={DRAWING_PEN.label} x={212} y={325.5} textAnchor="end">
      REFLECT
    </text>
    <text
      className={DRAWING_PEN.ampersand}
      x={222}
      y={326.5}
      textAnchor="middle"
    >
      &amp;
    </text>
    <text className={DRAWING_PEN.label} x={232} y={325.5}>
      OBSERVE
    </text>

    {/* On the loop: pain points on the user side, a new idea on the builder side */}
    <circle className={DRAWING_PEN.paper} cx={156} cy={252.5} r={13} />
    {PAIN_POINTS.map(({x, y, radius}) => (
      <circle
        key={`${x} ${y}`}
        className={DRAWING_PEN.accent}
        cx={x}
        cy={y}
        r={radius}
      />
    ))}
    <text className={DRAWING_PEN.label} x={136} y={256.5} textAnchor="end">
      PAIN POINTS
    </text>
    <circle className={DRAWING_PEN.paper} cx={288} cy={252.5} r={13} />
    {NEW_IDEA_SPARKS.map(spark => (
      <path key={spark} className={DRAWING_PEN.indigo} d={spark} />
    ))}
    <text className={DRAWING_PEN.label} x={308} y={256.5}>
      NEW IDEA
    </text>

    {/* Me to Claude: instruct */}
    <Shape as="path" pen={DRAWING_PEN.fineLine} d="M237.2 146.4L301 58" />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M300.4 64L301 58L295.6 60.5"
    />
    <text className={DRAWING_PEN.label} x={282} y={133.5}>
      INSTRUCT
    </text>

    {/* My two hats, against the sides, each tied to me by a dotted thread */}
    <path className={DRAWING_PEN.thread} d="M72 165.5L198 165.5" />
    <path className={DRAWING_PEN.thread} d="M246 165.5L370 165.5" />
    {CAP_OUTLINES.map(outline => (
      <Shape as="path" key={outline} pen={PEN.hat} d={outline} />
    ))}
    {CAP_SEAMS.map(seam => (
      <Shape as="path" key={seam} pen={PEN.seam} d={seam} />
    ))}
    <Shape as="circle" pen={DRAWING_PEN.softSolid} cx={40.2} cy={147.2} r={2} />
    <text className={DRAWING_PEN.label} x={46} y={188.5} textAnchor="middle">
      USER HAT
    </text>
    {HARD_HAT_OUTLINES.map(outline => (
      <Shape as="path" key={outline} pen={PEN.hat} d={outline} />
    ))}
    {HARD_HAT_SEAMS.map(seam => (
      <Shape as="path" key={seam} pen={PEN.seam} d={seam} />
    ))}
    <text className={DRAWING_PEN.label} x={398} y={188.5} textAnchor="middle">
      BUILDER HAT
    </text>

    {/* Me, in the middle */}
    <MePersona centreX={222} centreY={167.5} radius={22} />

    {/* The two app icons, the app on the user side and Claude on the builder side */}
    <WorkbenchIcon left={106} top={14.5} />
    <text className={DRAWING_PEN.label} x={96} y={38.5} textAnchor="end">
      APP
    </text>
    <ClaudeIcon left={298} top={14.5} />
    <text className={DRAWING_PEN.label} x={348} y={38.5}>
      CLAUDE
    </text>
  </DrawingFrame>
);
