import {
  ArrowHeadDirection,
  DRAWING_PEN,
  arrowHeadPath,
} from './common/drawingPen';
import {firmPen} from './common/firmLine';
import {Shape} from './common/Shape';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';

/** What this drawing adds to the drawing pen */
const PEN = {
  /** The harness, in a thick firm line */
  harness: firmPen('fill-card stroke-line', 1.5, '[stroke-linejoin:round]'),
  /** A repository, thinner */
  repository: firmPen('fill-card stroke-line', 1.2, '[stroke-linejoin:round]'),
  harnessName: 'fill-ink font-sans text-[15px] font-semibold',
  /** One of the things the harness holds */
  part: 'fill-ink-soft font-sans text-[11px]',
  repositoryName: 'fill-ink font-sans text-[11px] font-medium',
  /** A line of code in a repository */
  code: 'fill-none stroke-ink-faint stroke-[1.4] [stroke-linecap:round]',
  /** The check on a repository that runs on the harness */
  check:
    'fill-none stroke-pass stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]',
  /** The line from the harness down to each repository */
  line: 'fill-none stroke-accent stroke-[1.4] [stroke-linecap:round] [stroke-linejoin:round]',
  /** The repositories to come */
  more: 'fill-none stroke-ink-faint stroke-1 [stroke-dasharray:3_4]',
  dot: 'fill-ink-muted stroke-none',
};

const HARNESS = {left: 112, top: 50, width: 220, height: 92};
const MIDDLE_X = HARNESS.left + HARNESS.width / 2;
/** What the harness holds, each on a patch of wash */
const PARTS: readonly {name: string; left: number; width: number}[] = [
  {name: 'rules', left: 122, width: 41},
  {name: 'skills', left: 167, width: 41},
  {name: 'reviewers', left: 212, width: 58},
  {name: 'checks', left: 274, width: 48},
];
const PART_BOX = {top: 92, height: 24};

/** The red line: down from the harness, along, then down to each box */
const BRANCH_Y = 176;
const ARROW_TIP_Y = 210;

/** The boxes in the bottom row */
const ROW = {top: 216, height: 74};
const REPOSITORY_WIDTH = 108;
/** The repositories, each name on one line or two, and whether it already runs on the harness */
const REPOSITORIES: readonly {
  left: number;
  nameLines: readonly string[];
  checked: boolean;
}[] = [
  {left: 20, nameLines: ['mars-workbench'], checked: true},
  {left: 136, nameLines: ['mars-portfolio'], checked: true},
  {left: 252, nameLines: ['mars-workbench', '-native'], checked: false},
];
/** The box for the repositories to come */
const MORE = {left: 368, width: 56};

const FIRST_X = REPOSITORIES[0].left + REPOSITORY_WIDTH / 2;
const MORE_X = MORE.left + MORE.width / 2;

/**
 * One harness for every repository: its rules, skills, reviewers and checks
 * go down one red line to each. Drawn on the case drawing canvas in the
 * theme's variables.
 */
export const SharedHarnessDrawing = ({label}: DrawingProps) => {
  const renderArrow = (middleX: number) => (
    <path
      className={PEN.line}
      d={`M${middleX} ${BRANCH_Y}V${ARROW_TIP_Y}${arrowHeadPath(middleX, ARROW_TIP_Y, ArrowHeadDirection.Down)}`}
    />
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      <Shape
        as="rect"
        pen={PEN.harness}
        x={HARNESS.left}
        y={HARNESS.top}
        width={HARNESS.width}
        height={HARNESS.height}
        rx={5}
      />
      <text
        className={PEN.harnessName}
        x={MIDDLE_X}
        y={HARNESS.top + 26}
        textAnchor="middle"
      >
        mars-harness
      </text>
      {PARTS.map(({name, left, width}) => (
        <g key={name}>
          <rect
            className={DRAWING_PEN.wash}
            x={left}
            y={PART_BOX.top}
            width={width}
            height={PART_BOX.height}
            rx={3}
          />
          <text
            className={PEN.part}
            x={left + width / 2}
            y={PART_BOX.top + 16}
            textAnchor="middle"
          >
            {name}
          </text>
        </g>
      ))}

      <path
        className={PEN.line}
        d={`M${MIDDLE_X} ${HARNESS.top + HARNESS.height}V${BRANCH_Y}M${FIRST_X} ${BRANCH_Y}H${MORE_X}`}
      />
      {REPOSITORIES.map(({left, nameLines, checked}) => {
        const middleX = left + REPOSITORY_WIDTH / 2;
        const right = left + REPOSITORY_WIDTH;
        // One line sits in the middle of the room two lines would take
        const firstLineY = ROW.top + (nameLines.length > 1 ? 50 : 57);
        return (
          <g key={nameLines.join('')}>
            {renderArrow(middleX)}
            <Shape
              as="rect"
              pen={PEN.repository}
              x={left}
              y={ROW.top}
              width={REPOSITORY_WIDTH}
              height={ROW.height}
              rx={4}
            />
            <path
              className={PEN.code}
              d={`M${left + 12} ${ROW.top + 17}h58M${left + 12} ${ROW.top + 28}h74`}
            />
            {checked && (
              <path
                className={PEN.check}
                d={`M${right - 20} ${ROW.top + 20}l4 4l7 -8`}
              />
            )}
            {nameLines.map((line, index) => (
              <text
                key={line}
                className={PEN.repositoryName}
                x={middleX}
                y={firstLineY + index * 14}
                textAnchor="middle"
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
      {renderArrow(MORE_X)}
      <rect
        className={PEN.more}
        x={MORE.left}
        y={ROW.top}
        width={MORE.width}
        height={ROW.height}
        rx={4}
      />
      {[-9, 0, 9].map(offset => (
        <circle
          key={offset}
          className={PEN.dot}
          cx={MORE_X + offset}
          cy={ROW.top + ROW.height / 2}
          r={2}
        />
      ))}
    </DrawingFrame>
  );
};
