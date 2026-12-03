import {
  ArrowHeadDirection,
  SKETCH,
  arrowHeadPath,
} from '@/components/ui/sketch/sketchStyles';

/**
 * The small drawing helpers the projects' sketches share, each drawing one
 * kind of shape with the sketch pen (`SKETCH`).
 */

/** A rectangle with softly rounded corners, turned by `rotation` degrees about its middle when given. */
export const drawRect = (
  left: number,
  top: number,
  width: number,
  height: number,
  className: string,
  radius = 3,
  rotation = 0,
) => (
  <rect
    className={className}
    x={left}
    y={top}
    width={width}
    height={height}
    rx={radius}
    transform={
      rotation
        ? `rotate(${rotation} ${left + width / 2} ${top + height / 2})`
        : undefined
    }
  />
);

export const drawCircle = (
  centreX: number,
  centreY: number,
  radius: number,
  className: string,
) => <circle className={className} cx={centreX} cy={centreY} r={radius} />;

export const drawPath = (pathData: string, className = SKETCH.line) => (
  <path className={className} d={pathData} />
);

/** A small mono label, from `left`, on a baseline `top` down. */
export const drawLabel = (left: number, top: number, content: string) => (
  <text className={SKETCH.label} x={left} y={top}>
    {content}
  </text>
);

/** An arrow to the right, at height `rowY`, from `fromX` to its tip at `toX`. */
export const drawRightArrow = (fromX: number, rowY: number, toX: number) => (
  <>
    {drawPath(`M${fromX} ${rowY}H${toX}`)}
    {drawPath(arrowHeadPath(toX, rowY, ArrowHeadDirection.Right))}
  </>
);

/** How many rays a pencil firework has, and how far round its first one starts */
const RAY_COUNT = 8;
const FIRST_RAY_ANGLE = 0.3;

/** A pencil firework: short rays round a point, every other one shorter. */
export const drawBurst = (
  centreX: number,
  centreY: number,
  size: number,
  className: string,
) => {
  const pathData = Array.from({length: RAY_COUNT}, (_, ray) => {
    const angle = (ray / RAY_COUNT) * Math.PI * 2 + FIRST_RAY_ANGLE;
    const from = size * 0.35;
    const to = size * (ray % 2 ? 0.8 : 1);
    const pointAt = (distance: number) =>
      `${(centreX + Math.cos(angle) * distance).toFixed(1)} ${(centreY + Math.sin(angle) * distance).toFixed(1)}`;
    return `M${pointAt(from)}L${pointAt(to)}`;
  }).join('');
  return drawPath(pathData, className);
};

/** A line of handwriting: a small wave, `bumps` long, from `left` at height `rowY`. */
export const drawScribble = (left: number, rowY: number, bumps: number) =>
  drawPath(
    `M${left} ${rowY}q5 -4 10 0${'t10 0'.repeat(bumps - 1)}`,
    SKETCH.quietLine,
  );
