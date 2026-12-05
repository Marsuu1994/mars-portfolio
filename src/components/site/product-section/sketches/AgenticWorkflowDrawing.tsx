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
const PAGE_WIDTH = 480;
const PAGE_HEIGHT = 340;

/** Both app icons: a rounded square, as on a phone's home screen */
const ICON_SIZE = 40;
const ICON_RADIUS = 9.6;

/** The pain points: red dots clustered on the loop's left */
const PAIN_POINTS = [
  {x: 174, y: 255, radius: 4.2},
  {x: 180.8, y: 258, radius: 3.6},
  {x: 168, y: 258.8, radius: 3.4},
  {x: 177, y: 249, radius: 3},
  {x: 171, y: 249.8, radius: 2.6},
  {x: 183.8, y: 252, radius: 2.4},
];

/** The new idea: two indigo sparks on the loop's right */
const NEW_IDEA_SPARKS = [
  'M303 249.6Q304.2 254.8 309.4 256Q304.2 257.2 303 262.4Q301.8 257.2 296.6 256Q301.8 254.8 303 249.6Z',
  'M312 245.8Q312.6 248.4 315.2 249Q312.6 249.6 312 252.2Q311.4 249.6 308.8 249Q311.4 248.4 312 245.8Z',
];

/** The Mars Workbench app's mark: a bold M, as on its home-screen icon */
const WORKBENCH_MARK =
  'M135.6 46.2L135.6 27.8L140.3 27.8L144 37.5L147.7 27.8L152.4 27.8L152.4 46.2L148.1 46.2L148.1 34.9L145.7 41L142.3 41L139.9 34.9L139.9 46.2Z';

/**
 * Claude's mark, drawn on a 24 by 24 square (simple-icons, CC0), and where it
 * sits on its icon: 26 wide, centred.
 */
const CLAUDE_MARK =
  'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z';
const CLAUDE_MARK_PLACE = 'translate(323 24) scale(1.0833)';

/** The user's hat: a baseball cap, its crown and its bill */
const CAP_OUTLINES = [
  'M22.8 171C22.8 158 30.6 150.2 41 150.2C51.4 150.2 56.6 159.3 56.6 171Z',
  'M54 169.1C61.8 167.8 69.6 169.1 76.1 172.3C69.6 174.9 59.2 174.9 54 172.9Z',
];
const CAP_SEAMS = [
  'M39.7 150.2C35.8 158 35.1 164.5 36.5 171',
  'M48.8 152.2C46.2 159.3 46.2 165.8 47.5 171',
  'M24.8 165.8C33.2 167.1 46.2 167.1 56 165.8',
];

/** The builder's hat: a hard hat, its dome and its brim */
const HARD_HAT_OUTLINES = [
  'M420.1 169.7C420.1 155.4 429.2 146.9 438.3 146.9C448.7 146.9 455.2 155.4 455.2 169.7Z',
  'M407.1 171.7C412.3 169.1 417.5 169.1 420.1 169.7L455.2 169.7C458.4 169.7 459.8 171 459.8 172.9L413.6 173.6C410.4 173.6 407.8 172.9 407.1 171.7Z',
];
const HARD_HAT_SEAMS = [
  'M425.9 169.1C425.9 158 432.4 150.8 439.6 150.8C446.8 150.8 450.6 157.3 450.6 169.1',
  'M430.5 148.6C433.1 147.3 440.9 147.3 444.8 148.9',
  'M422.7 164.5L427.2 164.5',
];

interface AgenticWorkflowDrawingProps {
  /** What the drawing shows, for a reader who can't see it */
  label: string;
}

/**
 * Design case 1, Autobiographical Agentic Workflow: a triangle of me, the
 * Mars Workbench app and Claude, cut down the middle into my user half and
 * my builder half. I use the app daily and instruct Claude, Claude ships a
 * new iteration, and below me a loop of reflecting and observing turns pain
 * points and new ideas into the next instruction. Drawn on a 480 by 340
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
    <path className={SKETCH.wash} d="M240 37L144 37L240 170Z" />
    <path
      className={`${SKETCH.quietLine} ${SKETCH.dashed}`}
      d="M240 28L240 312"
    />

    {/* The app to me: daily use */}
    <path className={PEN.line} d="M160.4 59.7L224.8 148.9" />
    <path className={PEN.line} d="M219.3 146.5L224.8 148.9L224.2 142.9" />
    <text className={SKETCH.label} x={180} y={136} textAnchor="end">
      DAILY USE
    </text>

    {/* Claude to the app: a new iteration */}
    <path className={PEN.line} d="M312 37L168 37" />
    <path className={PEN.line} d="M173.2 34L168 37L173.2 40" />
    <rect
      className={PEN.paper}
      x={193.8}
      y={9}
      width={92.5}
      height={14}
      rx={3}
    />
    <text className={SKETCH.label} x={240} y={19} textAnchor="middle">
      NEW ITERATION
    </text>

    {/* Below me, the loop back to me: reflect & observe */}
    <path className={PEN.line} d="M215.3 215.1A66 43 0 1 0 264.7 215.1" />
    <path className={PEN.line} d="M270.6 213.7L264.7 215.1L268.9 219.5" />
    <rect
      className={PEN.paper}
      x={229.5}
      y={199}
      width={21}
      height={14}
      rx={3}
    />
    <text className={SKETCH.label} x={240} y={209} textAnchor="middle">
      ME
    </text>
    <text className={SKETCH.label} x={230} y={328} textAnchor="end">
      REFLECT
    </text>
    <text className={PEN.ampersand} x={240} y={329} textAnchor="middle">
      &amp;
    </text>
    <text className={SKETCH.label} x={250} y={328}>
      OBSERVE
    </text>

    {/* On the loop: pain points on the user side, a new idea on the builder side */}
    <circle className={PEN.paper} cx={174} cy={255} r={13} />
    {PAIN_POINTS.map(({x, y, radius}) => (
      <circle
        key={`${x} ${y}`}
        className={SKETCH.accent}
        cx={x}
        cy={y}
        r={radius}
      />
    ))}
    <text className={SKETCH.label} x={154} y={259} textAnchor="end">
      PAIN POINTS
    </text>
    <circle className={PEN.paper} cx={306} cy={255} r={13} />
    {NEW_IDEA_SPARKS.map(spark => (
      <path key={spark} className={SKETCH.indigo} d={spark} />
    ))}
    <text className={SKETCH.label} x={326} y={259}>
      NEW IDEA
    </text>

    {/* Me to Claude: instruct */}
    <path className={PEN.line} d="M255.2 148.9L319 60.5" />
    <path className={PEN.line} d="M318.4 66.5L319 60.5L313.6 63" />
    <text className={SKETCH.label} x={300} y={136}>
      INSTRUCT
    </text>

    {/* My two hats, against the sides, each tied to me by a dotted thread */}
    <path className={PEN.thread} d="M72 168L216 168" />
    <path className={PEN.thread} d="M264 168L406 168" />
    {CAP_OUTLINES.map(outline => (
      <path key={outline} className={PEN.hat} d={outline} />
    ))}
    {CAP_SEAMS.map(seam => (
      <path key={seam} className={PEN.seam} d={seam} />
    ))}
    <circle className={SKETCH.softSolid} cx={40.2} cy={149.7} r={2} />
    <text className={SKETCH.label} x={46} y={191} textAnchor="middle">
      USER HAT
    </text>
    {HARD_HAT_OUTLINES.map(outline => (
      <path key={outline} className={PEN.hat} d={outline} />
    ))}
    {HARD_HAT_SEAMS.map(seam => (
      <path key={seam} className={PEN.seam} d={seam} />
    ))}
    <text className={SKETCH.label} x={434} y={191} textAnchor="middle">
      BUILDER HAT
    </text>

    {/* Me, in the middle */}
    <circle className={PEN.paper} cx={240} cy={170} r={22} />
    <circle className={SKETCH.quietLine} cx={240} cy={170} r={22} />
    <circle className={SKETCH.solid} cx={240} cy={163} r={5.8} />
    <path
      className={PEN.line}
      d="M230 183Q230 171.8 240 171.8Q250 171.8 250 183"
    />

    {/* The two app icons, the app on the user side and Claude on the builder side */}
    <rect
      className={PEN.workbenchTile}
      x={124}
      y={17}
      width={ICON_SIZE}
      height={ICON_SIZE}
      rx={ICON_RADIUS}
    />
    <path className={PEN.workbenchMark} d={WORKBENCH_MARK} />
    <text className={SKETCH.label} x={114} y={41} textAnchor="end">
      APP
    </text>
    <rect
      className={PEN.claudeTile}
      x={316}
      y={17}
      width={ICON_SIZE}
      height={ICON_SIZE}
      rx={ICON_RADIUS}
    />
    <path
      className={PEN.claudeMark}
      transform={CLAUDE_MARK_PLACE}
      d={CLAUDE_MARK}
    />
    <text className={SKETCH.label} x={366} y={41}>
      CLAUDE
    </text>
  </svg>
);
