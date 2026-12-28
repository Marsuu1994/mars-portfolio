import {MovingGroup} from '../common/MovingGroup';
import {MovingPart} from '../common/MovingPart';
import {LINEAR, type Point, moveMotion} from '../common/movingDrawing';
import {CASE_DRAWING_BOX} from '../constants';
import {HARNESS_LEFT, HARNESS_TOP} from './geometry';
import {MOMENTS, PEN} from './scene';
import {Shape} from '../common/Shape';

/** The harness's dashed box: its corners, inside the harness */
const DASHED_INSET = 6;
const DASHED_SIDE = 48;
/** One dash and the gap after it */
const DASH_PERIOD = 7;
/** How far the dashes run each time Claude builds: three dashes and their gaps */
const RUN = DASH_PERIOD * 3;
/** How far either side of a side's line its window reaches, for the halo */
const WINDOW_REACH = 4;

/** A side of the dashed box: where it starts and the way it runs, clockwise */
interface Side {
  from: Point;
  along: Point;
}

const left = HARNESS_LEFT + DASHED_INSET;
const top = HARNESS_TOP + DASHED_INSET;
const right = left + DASHED_SIDE;
const bottom = top + DASHED_SIDE;
const SIDES: readonly Side[] = [
  {from: {x: left, y: top}, along: {x: 1, y: 0}},
  {from: {x: right, y: top}, along: {x: 0, y: 1}},
  {from: {x: right, y: bottom}, along: {x: -1, y: 0}},
  {from: {x: left, y: bottom}, along: {x: 0, y: -1}},
];

const {harnessRuns, roundOneDeparts, redoArrives, roundTwoDeparts, playLength} =
  MOMENTS;

/** Where a side's dashes stand through the loop: still, then running on by a run each time Claude builds */
const runs = [0, 0, RUN, RUN, RUN * 2, RUN * 2];
const runMoments = [
  0,
  harnessRuns,
  roundOneDeparts,
  redoArrives,
  roundTwoDeparts,
  playLength,
];

/** The box round a level or upright line from `start` to `end`, reaching either side of it for the halo */
const boxRound = ({x: startX, y: startY}: Point, {x: endX, y: endY}: Point) => {
  const level = startY === endY;
  return {
    x: Math.min(startX, endX) - (level ? 0 : WINDOW_REACH),
    y: Math.min(startY, endY) - (level ? WINDOW_REACH : 0),
    width: level ? Math.abs(endX - startX) : WINDOW_REACH * 2,
    height: level ? WINDOW_REACH * 2 : Math.abs(endY - startY),
  };
};
/** A point as an SVG path writes it */
const pointText = ({x, y}: Point) => `${x} ${y}`;

/**
 * The harness's dashed box while the drawing plays: each side is a window
 * on a dashed line longer than the side, which slides along it, clockwise,
 * each time Claude builds, so the dashes run round the box. A run is a whole
 * number of dashes, so the box looks the same before and after one.
 */
export const HarnessDashes = () =>
  SIDES.map(({from: {x: fromX, y: fromY}, along: {x: alongX, y: alongY}}) => {
    const end = {
      x: fromX + alongX * DASHED_SIDE,
      y: fromY + alongY * DASHED_SIDE,
    };
    // The longer line starts as far back as the dashes run in a loop
    const back = RUN * 2;
    const start = {x: fromX - alongX * back, y: fromY - alongY * back};
    const sideWindow = boxRound({x: fromX, y: fromY}, end);
    const strip = boxRound(start, end);
    return (
      <MovingGroup
        key={`${fromX} ${fromY}`}
        box={sideWindow}
        parent={CASE_DRAWING_BOX}
        playLength={playLength}
        clipped
      >
        <MovingPart
          box={strip}
          parent={sideWindow}
          motions={[
            moveMotion(
              runs.map(run => ({x: alongX * run, y: alongY * run})),
              runMoments,
              LINEAR,
            ),
          ]}
          playLength={playLength}
        >
          <Shape
            as="path"
            pen={PEN.boundary}
            d={`M${pointText(start)}L${pointText(end)}`}
          />
        </MovingPart>
      </MovingGroup>
    );
  });
