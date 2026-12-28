import type {ReactNode} from 'react';
import {DRAWING_PEN} from './common/drawingPen';
import {WorkbenchIcon} from './common/WorkbenchIcon';
import {CASE_DRAWING_CANVAS} from './constants';
import {DrawingFrame} from './DrawingFrame';
import type {DrawingProps} from './drawingProps';
import {Shape} from './common/Shape';

/** What this drawing adds to the drawing pen */
const PEN = {
  /** A small idea's dot, filled */
  ideaDot: 'fill-ink-faint stroke-none',
};

/** The Mars Workbench app's icon, in the canvas's middle: its top left corner */
const APP_ICON = {left: 202, top: 146};

/** How far a hollow idea's paper reaches past its ring, so the hairline stops short of it */
const HOLLOW_GAP = 1.5;

/** A small idea: the hairline out to it from near the app icon, and its dot */
interface Idea {
  fromX: number;
  fromY: number;
  x: number;
  y: number;
  radius: number;
  /** A ring rather than a filled dot */
  hollow?: boolean;
}

/** The eighteen small ideas, round the app icon clockwise from its left */
const IDEAS: readonly Idea[] = [
  {fromX: 192.3, fromY: 162, x: 99.1, y: 149.5, radius: 3.2},
  {fromX: 208, fromY: 139.5, x: 177.1, y: 81.2, radius: 3.2, hollow: true},
  {fromX: 213.8, fromY: 137.1, x: 188.2, y: 46.7, radius: 2.6},
  {fromX: 221.6, fromY: 136, x: 221.2, y: 96, radius: 3.2, hollow: true},
  {fromX: 229.9, fromY: 137, x: 260.2, y: 25.1, radius: 2.6, hollow: true},
  {fromX: 236.9, fromY: 140, x: 281.6, y: 61.9, radius: 2},
  {fromX: 240.9, fromY: 142.7, x: 307.7, y: 60.4, radius: 2, hollow: true},
  {fromX: 251.9, fromY: 163.2, x: 317.6, y: 157, radius: 2, hollow: true},
  {fromX: 251.6, fromY: 171, x: 316.7, y: 182, radius: 2},
  {fromX: 249.8, fromY: 177.2, x: 357.5, y: 220.4, radius: 2.6, hollow: true},
  {fromX: 240.9, fromY: 189.3, x: 300.1, y: 262.3, radius: 2, hollow: true},
  {fromX: 235.1, fromY: 193, x: 252.5, y: 229, radius: 3.2},
  {fromX: 229.7, fromY: 195, x: 253.6, y: 285.9, radius: 2.6},
  {fromX: 222.1, fromY: 196, x: 222.2, y: 290, radius: 2},
  {fromX: 214.2, fromY: 195, x: 203.9, y: 233.6, radius: 2.6},
  {fromX: 209.3, fromY: 193.2, x: 169.7, y: 278.4, radius: 2.6, hollow: true},
  {fromX: 193.9, fromY: 176.4, x: 156.4, y: 190.3, radius: 2.6, hollow: true},
  {fromX: 192.3, fromY: 170.6, x: 127.1, y: 180.6, radius: 2},
];

/** A direction's node: its circle's radius, and the red dot that ends its line */
const NODE_RADIUS = 17;
const END_DOT_RADIUS = 2.2;
/** A direction's name sits above a top node and below a bottom one */
const NAME_ABOVE = 29;
const NAME_BELOW = 32;

/** One of the four directions */
interface Direction {
  name: string;
  /** Its firm line, from near the app icon to its red dot */
  lineFrom: readonly [number, number];
  lineTo: readonly [number, number];
  /** Its node's centre */
  x: number;
  y: number;
  /** Whether its name is above its node */
  nameAbove: boolean;
  /** Its icon, in the node */
  icon: ReactNode;
}

/** Frictionless tracking: a line of progress over a baseline */
const TRACKING_POINTS = [
  [85, 80],
  [90, 75],
  [95, 78],
  [102, 70],
] as const;
const trackingIcon = (
  <>
    <Shape as="path" pen={DRAWING_PEN.fineLine} d="M85 80L90 75L95 78L102 70" />
    {TRACKING_POINTS.map(([pointX, pointY]) => (
      <Shape
        as="circle"
        key={`${pointX} ${pointY}`}
        pen={DRAWING_PEN.softSolid}
        cx={pointX}
        cy={pointY}
        r={1.5}
      />
    ))}
    <path className={DRAWING_PEN.quietLine} d="M84 84L104 84" />
  </>
);

/** Emotion measurement: a heartbeat */
const emotionIcon = (
  <Shape
    as="path"
    pen={DRAWING_PEN.fineLine}
    d="M340 76L345 76L347 70L350 82L353 73L355 76L360 76"
  />
);

/** A wearable: a watch, its washed face, its straps and its hands */
const wearableIcon = (
  <>
    <rect
      className={DRAWING_PEN.wash}
      x={88}
      y={249}
      width={12}
      height={14}
      rx={3}
    />
    <Shape
      as="rect"
      pen={DRAWING_PEN.fineLine}
      x={88}
      y={249}
      width={12}
      height={14}
      rx={3}
    />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M90.5 249L91 244M97.5 249L97 244M90.5 263L91 268M97.5 263L97 268M94 253L94 256L96.5 257.5"
    />
  </>
);

/** An AI coach's beard, round his chin, filled with the wash */
const BEARD =
  'M344.2 252.8Q350 256.2 355.8 252.8Q357 255.6 355.2 257.4Q355.4 260.4 352.4 261Q350 263.4 347.6 261Q344.6 260.4 344.8 257.4Q343 255.6 344.2 252.8Z';

/**
 * An AI coach, drawn as a kind elder like a Greek bust: his shoulders, a bald
 * head with curls at each side, dot eyes, a curled beard and a smile. He is
 * drawn only here, so he stays in this drawing.
 */
const elderIcon = (
  <>
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M341 270L341.8 265.4Q345.4 263.4 350 263.4Q354.6 263.4 358.2 265.4L359 270"
    />
    <Shape as="circle" pen={DRAWING_PEN.fineBox} cx={350} cy={250.6} r={6.4} />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M343.8 248.6Q342 248.8 342.6 250.6Q341.4 251.8 343.2 253M356.2 248.6Q358 248.8 357.4 250.6Q358.6 251.8 356.8 253"
    />
    <Shape
      as="circle"
      pen={DRAWING_PEN.softSolid}
      cx={347.7}
      cy={250}
      r={0.75}
    />
    <Shape
      as="circle"
      pen={DRAWING_PEN.softSolid}
      cx={352.3}
      cy={250}
      r={0.75}
    />
    <path className={DRAWING_PEN.wash} d={BEARD} />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M344.2 252.8Q343 255.6 344.8 257.4Q344.6 260.4 347.6 261Q350 263.4 352.4 261Q355.4 260.4 355.2 257.4Q357 255.6 355.8 252.8"
    />
    <Shape
      as="path"
      pen={DRAWING_PEN.fineLine}
      d="M348 254.4Q350 255.6 352 254.4"
    />
  </>
);

/** The four directions: the top two, then the bottom two, each from the left */
const DIRECTIONS: readonly Direction[] = [
  {
    name: 'FRICTIONLESS TRACKING',
    lineFrom: [196, 147.7],
    lineTo: [111.2, 88.1],
    x: 94,
    y: 76,
    nameAbove: true,
    icon: trackingIcon,
  },
  {
    name: 'EMOTION MEASUREMENT',
    lineFrom: [248, 147.7],
    lineTo: [332.8, 88.1],
    x: 350,
    y: 76,
    nameAbove: true,
    icon: emotionIcon,
  },
  {
    name: 'WEARABLE',
    lineFrom: [196, 184.3],
    lineTo: [111.2, 243.9],
    x: 94,
    y: 256,
    nameAbove: false,
    icon: wearableIcon,
  },
  {
    name: 'AI COACH',
    lineFrom: [248, 184.3],
    lineTo: [332.8, 243.9],
    x: 350,
    y: 256,
    nameAbove: false,
    icon: elderIcon,
  },
];

/**
 * Future case 1, Where should the app go?: the Mars Workbench app's icon in
 * the middle, faint dashed hairlines out to many small ideas, and four firm
 * lines, each ending in a red dot, out to the four directions: frictionless
 * tracking, emotion measurement, a wearable and an AI coach. Drawn on a 444
 * by 333 page in the theme's variables, so it follows the theme; the app icon
 * keeps its own colours in both themes.
 */
export const FutureDirectionsDrawing = ({label}: DrawingProps) => {
  const renderIdea = ({fromX, fromY, x, y, radius, hollow}: Idea) => (
    <g key={`${x} ${y}`}>
      <path className={DRAWING_PEN.thread} d={`M${fromX} ${fromY}L${x} ${y}`} />
      {hollow ? (
        <>
          <circle
            className={DRAWING_PEN.paper}
            cx={x}
            cy={y}
            r={radius + HOLLOW_GAP}
          />
          <circle className={DRAWING_PEN.quietLine} cx={x} cy={y} r={radius} />
        </>
      ) : (
        <circle className={PEN.ideaDot} cx={x} cy={y} r={radius} />
      )}
    </g>
  );

  const renderLine = ({name, lineFrom, lineTo}: Direction) => {
    const [endX, endY] = lineTo;
    return (
      <g key={name}>
        <Shape
          as="path"
          pen={DRAWING_PEN.fineLine}
          d={`M${lineFrom.join(' ')}L${endX} ${endY}`}
        />
        <circle
          className={DRAWING_PEN.accent}
          cx={endX}
          cy={endY}
          r={END_DOT_RADIUS}
        />
      </g>
    );
  };

  const renderNode = ({name, x, y, nameAbove, icon}: Direction) => (
    <g key={name}>
      <Shape
        as="circle"
        pen={DRAWING_PEN.fineBox}
        cx={x}
        cy={y}
        r={NODE_RADIUS}
      />
      {icon}
      <text
        className={DRAWING_PEN.label}
        x={x}
        y={nameAbove ? y - NAME_ABOVE : y + NAME_BELOW}
        textAnchor="middle"
      >
        {name}
      </text>
    </g>
  );

  return (
    <DrawingFrame label={label} {...CASE_DRAWING_CANVAS}>
      {IDEAS.map(renderIdea)}
      {DIRECTIONS.map(renderLine)}
      {DIRECTIONS.map(renderNode)}
      <WorkbenchIcon {...APP_ICON} />
    </DrawingFrame>
  );
};
