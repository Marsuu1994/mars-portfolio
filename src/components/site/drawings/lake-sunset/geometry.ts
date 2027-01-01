/** Where everything in the lake sunset drawing sits, on the compact canvas */
import type {Box} from '../common/movingDrawing';
import {COMPACT_DRAWING_CANVAS} from '../constants';

export const CANVAS_BOX: Box = {x: 0, y: 0, ...COMPACT_DRAWING_CANVAS};

/** The far shore, where the sky meets the water */
export const HORIZON_Y = 190;

/** The sun, drawn with its centre on the horizon */
export const SUN = {x: 262, y: HORIZON_Y, radius: 42.5};
/** How far above the horizon the still frame's sun stands: its edge just touches the water */
export const STILL_SUN_RISE = -40;
/** The sun and the gold around it */
export const SUN_BOX: Box = {
  x: SUN.x - 100,
  y: SUN.y - 100,
  width: 200,
  height: 200,
};

/** The light on the water: lines under the sun, each longer the nearer it is */
export const RIPPLES: readonly {y: number; length: number}[] = [
  {y: 199, length: 58},
  {y: 207, length: 84},
  {y: 217, length: 108},
  {y: 229, length: 132},
  {y: 243, length: 156},
  {y: 259, length: 180},
  {y: 277, length: 204},
];

/** A line of light on the water, with a gap right of its middle */
export const ripplePath = ({y, length}: {y: number; length: number}) =>
  `M${SUN.x - length / 2} ${y}H${SUN.x - length * 0.12}M${SUN.x + length * 0.04} ${y}H${SUN.x + length / 2}`;

/** The near shore's edge, from the left side of the drawing to its foot */
export const SHORE =
  'M0 216C40 212 84 214 108 220C132 228 126 246 146 258C160 267 158 284 172 300';
/** Two folds of the ground */
export const GROUND =
  'M16 240C38 236 62 238 84 242M34 264C58 261 82 263 104 270';

/** The house on the shore: its shape, its walls, its roof, its chimney and its door */
export const HOUSE = {
  shape: 'M52 218V184L74 166L96 184V218Z',
  walls: 'M52 218V185M96 218V185',
  roof: 'M46 189L74 166L102 189',
  chimney: 'M86 175V164H92V181',
  door: 'M80 218V200H89V218',
};
export const WINDOW_PANE: Box = {x: 64, y: 196, width: 11, height: 12};
