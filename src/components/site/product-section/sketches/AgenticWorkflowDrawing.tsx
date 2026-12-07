import {SKETCH} from '@/components/ui/sketch/sketchStyles';

/**
 * The finer pen this drawing adds to the sketch pen: thinner lines, so the
 * triangle, the loop and the two hats read as one light diagram.
 */
const PEN = {
  /** Every edge, the loop and the outlines */
  line: 'fill-none stroke-ink-soft stroke-[0.9] [stroke-linecap:round] [stroke-linejoin:round]',
  /** A hat, filled with the wash and outlined with the edges' line */
  hat: 'fill-wash stroke-ink-soft stroke-[0.9] [stroke-linejoin:round]',
  /** A hat's seams, brim and band */
  seam: 'fill-none stroke-ink-soft stroke-[0.6] [stroke-linecap:round] [stroke-linejoin:round]',
  /** The dotted thread from each hat to me */
  thread:
    'fill-none stroke-ink-faint stroke-[0.7] [stroke-linecap:round] [stroke-dasharray:2_3]',
  /** The card's paper, laid under a label or a node so the lines stop short of it */
  paper: 'fill-card stroke-none',
  /** The & between REFLECT and OBSERVE, on the divider */
  ampersand: 'fill-ink font-mono text-[13px] font-medium',
  workbenchTile: 'fill-workbench-tile',
  workbenchMark: 'fill-workbench-mark',
  claudeTile: 'fill-claude-tile',
  claudeMark: 'fill-on-claude',
};

/** The page the drawing is drawn on, the drawing area's own shape */
const PAGE_WIDTH = 444;
const PAGE_HEIGHT = 333;

/** Both app icons: a rounded square, as on a phone's home screen */
const ICON_SIZE = 40;
const ICON_RADIUS = 9.6;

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

/** The Mars Workbench app's mark: a bold M, as on its home-screen icon */
const WORKBENCH_MARK =
  'M117.6 43.7L117.6 25.3L122.3 25.3L126 35L129.7 25.3L134.4 25.3L134.4 43.7L130.1 43.7L130.1 32.4L127.7 38.5L124.3 38.5L121.9 32.4L121.9 43.7Z';

/**
 * Claude's mark, drawn on a 24 by 24 square (simple-icons, CC0), and where it
 * sits on its icon: 26 wide, centred.
 */
const CLAUDE_MARK =
  'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z';
const CLAUDE_MARK_PLACE = 'translate(305 21.5) scale(1.0833)';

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

interface AgenticWorkflowDrawingProps {
  /**
   * The drawing's accessible name, the case's `drawingLabel`: a screen reader
   * reads it out in place of the picture
   */
  label: string;
}

/**
 * Design case 1, Autobiographical Agentic Workflow: a triangle of me, the
 * Mars Workbench app and Claude, cut down the middle into my user half and
 * my builder half. I use the app daily and instruct Claude, Claude ships a
 * new iteration, and below me a loop of reflecting and observing turns pain
 * points and new ideas into the next instruction. Drawn on a 444 by 333
 * page in the theme's variables, so it follows the theme; the two app icons
 * keep their own colours in both themes.
 */
export const AgenticWorkflowDrawing = ({
  label,
}: AgenticWorkflowDrawingProps) => (
  <svg
    viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`}
    role="img"
    aria-label={label}
    className="block size-full"
  >
    {/* The user half of the triangle, washed, and the divider between the halves */}
    <path className={SKETCH.wash} d="M222 34.5L126 34.5L222 167.5Z" />
    <path
      className={`${SKETCH.quietLine} ${SKETCH.dashed}`}
      d="M222 25.5L222 309.5"
    />

    {/* The app to me: daily use */}
    <path className={PEN.line} d="M142.4 57.2L206.8 146.4" />
    <path className={PEN.line} d="M201.3 144L206.8 146.4L206.2 140.4" />
    <text className={SKETCH.label} x={162} y={133.5} textAnchor="end">
      DAILY USE
    </text>

    {/* Claude to the app: a new iteration */}
    <path className={PEN.line} d="M294 34.5L150 34.5" />
    <path className={PEN.line} d="M155.2 31.5L150 34.5L155.2 37.5" />
    <rect
      className={PEN.paper}
      x={175.8}
      y={6.5}
      width={92.5}
      height={14}
      rx={3}
    />
    <text className={SKETCH.label} x={222} y={16.5} textAnchor="middle">
      NEW ITERATION
    </text>

    {/* Below me, the loop back to me: reflect & observe */}
    <path className={PEN.line} d="M197.3 212.6A66 43 0 1 0 246.7 212.6" />
    <path className={PEN.line} d="M252.6 211.2L246.7 212.6L250.9 217" />
    <rect
      className={PEN.paper}
      x={211.5}
      y={196.5}
      width={21}
      height={14}
      rx={3}
    />
    <text className={SKETCH.label} x={222} y={206.5} textAnchor="middle">
      ME
    </text>
    <text className={SKETCH.label} x={212} y={325.5} textAnchor="end">
      REFLECT
    </text>
    <text className={PEN.ampersand} x={222} y={326.5} textAnchor="middle">
      &amp;
    </text>
    <text className={SKETCH.label} x={232} y={325.5}>
      OBSERVE
    </text>

    {/* On the loop: pain points on the user side, a new idea on the builder side */}
    <circle className={PEN.paper} cx={156} cy={252.5} r={13} />
    {PAIN_POINTS.map(({x, y, radius}) => (
      <circle
        key={`${x} ${y}`}
        className={SKETCH.accent}
        cx={x}
        cy={y}
        r={radius}
      />
    ))}
    <text className={SKETCH.label} x={136} y={256.5} textAnchor="end">
      PAIN POINTS
    </text>
    <circle className={PEN.paper} cx={288} cy={252.5} r={13} />
    {NEW_IDEA_SPARKS.map(spark => (
      <path key={spark} className={SKETCH.indigo} d={spark} />
    ))}
    <text className={SKETCH.label} x={308} y={256.5}>
      NEW IDEA
    </text>

    {/* Me to Claude: instruct */}
    <path className={PEN.line} d="M237.2 146.4L301 58" />
    <path className={PEN.line} d="M300.4 64L301 58L295.6 60.5" />
    <text className={SKETCH.label} x={282} y={133.5}>
      INSTRUCT
    </text>

    {/* My two hats, against the sides, each tied to me by a dotted thread */}
    <path className={PEN.thread} d="M72 165.5L198 165.5" />
    <path className={PEN.thread} d="M246 165.5L370 165.5" />
    {CAP_OUTLINES.map(outline => (
      <path key={outline} className={PEN.hat} d={outline} />
    ))}
    {CAP_SEAMS.map(seam => (
      <path key={seam} className={PEN.seam} d={seam} />
    ))}
    <circle className={SKETCH.softSolid} cx={40.2} cy={147.2} r={2} />
    <text className={SKETCH.label} x={46} y={188.5} textAnchor="middle">
      USER HAT
    </text>
    {HARD_HAT_OUTLINES.map(outline => (
      <path key={outline} className={PEN.hat} d={outline} />
    ))}
    {HARD_HAT_SEAMS.map(seam => (
      <path key={seam} className={PEN.seam} d={seam} />
    ))}
    <text className={SKETCH.label} x={398} y={188.5} textAnchor="middle">
      BUILDER HAT
    </text>

    {/* Me, in the middle */}
    <circle className={PEN.paper} cx={222} cy={167.5} r={22} />
    <circle className={SKETCH.quietLine} cx={222} cy={167.5} r={22} />
    <circle className={SKETCH.solid} cx={222} cy={160.5} r={5.8} />
    <path
      className={PEN.line}
      d="M212 180.5Q212 169.3 222 169.3Q232 169.3 232 180.5"
    />

    {/* The two app icons, the app on the user side and Claude on the builder side */}
    <rect
      className={PEN.workbenchTile}
      x={106}
      y={14.5}
      width={ICON_SIZE}
      height={ICON_SIZE}
      rx={ICON_RADIUS}
    />
    <path className={PEN.workbenchMark} d={WORKBENCH_MARK} />
    <text className={SKETCH.label} x={96} y={38.5} textAnchor="end">
      APP
    </text>
    <rect
      className={PEN.claudeTile}
      x={298}
      y={14.5}
      width={ICON_SIZE}
      height={ICON_SIZE}
      rx={ICON_RADIUS}
    />
    <path
      className={PEN.claudeMark}
      transform={CLAUDE_MARK_PLACE}
      d={CLAUDE_MARK}
    />
    <text className={SKETCH.label} x={348} y={38.5}>
      CLAUDE
    </text>
  </svg>
);
