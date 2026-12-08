import {classNames} from '@/components/ui/classNames';
import {
  ArrowHeadDirection,
  SKETCH,
  arrowHeadPath,
} from '@/components/ui/sketch/sketchStyles';
import {SketchFrame} from '@/components/ui/sketch/SketchFrame';
import type {CaseDrawingProps} from './caseDrawingProps';

/** Placeholder sketch: Claude and the board both talk to one MCP server. */
export const McpServerSketch = ({label}: CaseDrawingProps) => (
  <SketchFrame label={label}>
    <rect className={SKETCH.box} x={24} y={112} width={92} height={54} rx={4} />
    <text className={SKETCH.word} x={70} y={144} textAnchor="middle">
      Claude
    </text>
    <rect
      className={SKETCH.box}
      x={154}
      y={104}
      width={92}
      height={70}
      rx={4}
    />
    <text className={SKETCH.word} x={200} y={136} textAnchor="middle">
      MCP
    </text>
    <text className={SKETCH.label} x={200} y={154} textAnchor="middle">
      server
    </text>
    <rect
      className={SKETCH.box}
      x={284}
      y={112}
      width={92}
      height={54}
      rx={4}
    />
    <text className={SKETCH.word} x={330} y={144} textAnchor="middle">
      Board
    </text>
    {/* Claude asks the server and hears back; the server reaches the board */}
    <path className={SKETCH.line} d="M116 130H150" />
    <path
      className={SKETCH.line}
      d={arrowHeadPath(152, 130, ArrowHeadDirection.Right)}
    />
    <path className={SKETCH.line} d="M154 150H120" />
    <path
      className={SKETCH.line}
      d={arrowHeadPath(118, 150, ArrowHeadDirection.Left)}
    />
    <path className={SKETCH.line} d="M246 139H280" />
    <path
      className={SKETCH.line}
      d={arrowHeadPath(282, 139, ArrowHeadDirection.Right)}
    />
    <text className={SKETCH.label} x={135} y={98} textAnchor="middle">
      tools
    </text>
    <rect
      className={SKETCH.accent}
      x={190}
      y={96}
      width={20}
      height={10}
      rx={2}
    />
    {/* The server's data, below it */}
    <path className={SKETCH.line} d="M200 174V204" />
    <path
      className={SKETCH.line}
      d={arrowHeadPath(200, 206, ArrowHeadDirection.Down)}
    />
    <ellipse className={SKETCH.box} cx={200} cy={216} rx={34} ry={8} />
    <path
      className={SKETCH.line}
      d="M166 216V244C166 254 234 254 234 244V216"
    />
    <text className={SKETCH.label} x={200} y={240} textAnchor="middle">
      data
    </text>
    <path
      className={classNames(SKETCH.quietLine, SKETCH.dashed)}
      d="M330 166V230H244"
    />
  </SketchFrame>
);
