import {DRAWING_PEN} from './drawingPen';
import {Shape} from './Shape';

const BAR_PEN = 'fill-ink-faint stroke-none';

/** How tall each bar is, from left to right */
const BAR_HEIGHTS = [10, 18, 7, 14];
const BAR_WIDTH = 5;
const BAR_PITCH = 8;
/** How far the line reaches past the middle, and the bars start before it */
const BASE_HALF_WIDTH = 18;
const FIRST_BAR_OFFSET = 15;

interface PlanningHistoryBarsProps {
  centreX: number;
  /** The line the bars stand on */
  baseY: number;
}

/** My planning history, such as how last week went: four small bars on a line. */
export const PlanningHistoryBars = ({
  centreX,
  baseY,
}: PlanningHistoryBarsProps) => (
  <>
    {BAR_HEIGHTS.map((height, index) => (
      <rect
        key={index}
        className={BAR_PEN}
        x={centreX - FIRST_BAR_OFFSET + index * BAR_PITCH}
        y={baseY - 1 - height}
        width={BAR_WIDTH}
        height={height}
        rx={1}
      />
    ))}
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d={`M${centreX - BASE_HALF_WIDTH} ${baseY}h${2 * BASE_HALF_WIDTH}`}
    />
  </>
);
