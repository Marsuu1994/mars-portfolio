/** The parts of the building site that move, as they are at one moment: the worker draws them over the backdrop. */
import type {SiteLayout} from './constants';
import {
  type Facing,
  drawBuilder,
  drawRunner,
  jumpHeight,
  walk,
} from './drawBuilder';
import {
  drawBarrow,
  drawCraneLoad,
  drawDigger,
  drawDust,
  drawFallingEarth,
  drawForeman,
  drawMixer,
  drawSparks,
} from './drawTools';
import {type Pencil, QUIET, SINGLE, SiteColour} from './pencil';
import {
  PILE_LENGTH,
  PILE_TOP,
  type RigState,
  ShuttleStage,
  rigAt,
  shuttleAt,
} from './pileCycle';
import {
  FULL_TURN,
  type Point,
  clamp,
  easeInOut,
  mix,
  progress,
} from './siteMaths';
import {
  CRANE_OPACITY,
  CRATE_HEIGHT,
  craneOf,
  pitFloorOf,
  rigTopOf,
} from './siteParts';

/** The colours of the vests along the rope, and behind the barrows */
const CREW_VESTS = [
  SiteColour.Gold,
  SiteColour.Card,
  SiteColour.Blue,
  SiteColour.Card,
];

/** How far a blow lifts what stands `distance` away from it: it reaches further things later, and less. */
const joltFrom = (sinceBlow: number, distance: number, height: number) => {
  const age = sinceBlow - distance / 900;
  if (age < 0 || age > 0.26) return 0;
  return (
    height *
    clamp(1.3 - distance / 420, 0.25) *
    Math.sin((age / 0.26) * Math.PI)
  );
};

/** One pile, from its top down */
const drawPile = (
  {rect, line}: Pencil,
  [middleX, top]: Point,
  length: number,
  seed: number,
) => {
  const bottom = top + length;
  rect([middleX - 7, top], 14, length, {
    fill: SiteColour.Card,
    seed,
    width: 1.4,
  });
  line([middleX - 7, top + 5], [middleX + 7, top + 5], {...QUIET, width: 1});
  line([middleX + 2.5, top + 9], [middleX + 2.5, bottom - 5], {
    ...QUIET,
    width: 0.8,
    colour: SiteColour.Faint,
  });
};

/** The pile being driven, and the ones under it, fading into the ground */
const drawDrivenPiles = (
  pencil: Pencil,
  {groundY, height, rigX}: SiteLayout,
  {pileTop, sinceBlow}: RigState,
) => {
  const {atOpacity} = pencil;
  const shake =
    sinceBlow >= 0 && sinceBlow < 0.3
      ? Math.sin(sinceBlow * 60) * 0.56 * (1 - sinceBlow / 0.3)
      : 0;
  for (let i = 0; i < 4; i++) {
    const top = groundY - pileTop + i * PILE_LENGTH;
    if (top >= height) break;
    const depth = progress(top + PILE_LENGTH / 2, groundY + 20, height);
    atOpacity(1 - 0.72 * depth, () =>
      drawPile(pencil, [rigX + shake, top], PILE_LENGTH, i),
    );
  }
};

/** Two builders carry the next pile in, tip it up onto the last one, cheer, and run off */
const drawNextPile = (
  pencil: Pencil,
  {groundY, rigX, scale}: SiteLayout,
  time: number,
  joltAt: (atX: number) => number,
) => {
  if (time < 11.4) return;
  const {place} = pencil;
  if (time > 16.5) {
    drawPile(
      pencil,
      [rigX, groundY - PILE_TOP.first],
      PILE_TOP.first - PILE_TOP.last,
      0,
    );
    const run = Math.max(0, time - 16.9) * 92;
    [SiteColour.Gold, SiteColour.Card].forEach((vest, index) => {
      const atX = rigX - (index === 0 ? 26 : 12) - run;
      if (run > 0) {
        drawRunner(pencil, run + index * 5, {
          at: [atX, groundY],
          facing: -1,
          scale,
          vest,
        });
        return;
      }
      drawBuilder(pencil, {
        at: [atX, groundY - jumpHeight(time, index)],
        scale,
        hands: [
          [-6.5, -9.4],
          [6.5, -9.4],
        ],
        vest,
      });
    });
    return;
  }

  const carried = progress(time, 11.4, 14.6);
  const isWalking = carried < 1;
  const tipped = easeInOut(progress(time, 14.8, 16.2));
  /** The pile's lower end: carried at the shoulder, then set down on the last pile */
  const footX = mix(-20, rigX, carried);
  const footY = mix(
    groundY - 21 * scale,
    groundY - PILE_TOP.last,
    easeInOut(progress(time, 14.8, 15.6)),
  );
  const turn = (tipped * Math.PI) / 2;
  const walked = carried * (rigX + 20);
  const feetOf = (distance: number, standing: readonly [Point, Point]) =>
    isWalking ? walk(distance / scale).feet : standing;

  // The one behind holds the pile further up, and pushes
  const holdX = footX - Math.cos(turn) * 46;
  const holdY = footY - Math.sin(turn) * 46;
  drawBuilder(pencil, {
    at: [footX - mix(58, 26, tipped), groundY - joltAt(footX - 50)],
    scale,
    lean: mix(0.05, 0.3, tipped),
    feet: feetOf(walked, [
      [-4, 0],
      [4, 0],
    ]),
    grip: [
      [Math.max(holdX, footX - 40), Math.max(holdY, groundY - 34 * scale)],
      [
        Math.max(holdX + 5, footX - 36),
        Math.max(holdY + 2, groundY - 32 * scale),
      ],
    ],
    vest: SiteColour.Gold,
  });
  // The one in front guides its foot
  const guideY = Math.min(footY + 1, groundY - 9);
  drawBuilder(pencil, {
    at: [footX - mix(10, 15, tipped), groundY - joltAt(footX)],
    scale,
    lean: mix(0.05, 0.35, tipped),
    feet: feetOf(walked + 7, [
      [-4, 0],
      [3, 0],
    ]),
    grip: [
      [footX - 8, guideY],
      [footX - 5, guideY],
    ],
  });
  place({at: [footX, footY], turn: turn - Math.PI / 2}, () =>
    drawPile(pencil, [0, -PILE_LENGTH], PILE_LENGTH, 2),
  );
};

/** The hammer on its rope, and the pulley the rope runs over */
const drawHammer = (
  {line, circle, rect, path}: Pencil,
  layout: SiteLayout,
  {hammer, pull, sinceBlow}: RigState,
) => {
  const {groundY, rigX} = layout;
  const pulleyY = rigTopOf(layout) + 6;
  // It bounces a little as it lands
  const bounce =
    sinceBlow > 0 && sinceBlow < 0.12
      ? 3 * Math.sin((sinceBlow / 0.12) * Math.PI)
      : 0;
  const foot = groundY - hammer - bounce;
  line([rigX, foot - 26], [rigX, pulleyY], {
    ...SINGLE,
    width: 1.1,
    wobble: 0.1,
  });
  circle([rigX, pulleyY], 7, {fill: SiteColour.Card, width: 1.5});
  const spokeX = Math.cos(pull * 5) * 6;
  const spokeY = Math.sin(pull * 5) * 6;
  line([rigX + spokeX, pulleyY + spokeY], [rigX - spokeX, pulleyY - spokeY], {
    ...QUIET,
    width: 1,
  });
  rect([rigX - 17, foot - 24], 34, 24, {
    fill: SiteColour.Muted,
    width: 1.4,
    seed: 2,
  });
  line([rigX - 12, foot - 18], [rigX + 12, foot - 18], {
    ...QUIET,
    colour: SiteColour.Card,
    width: 1,
    opacity: 0.6,
  });
  path(
    [
      [rigX - 5, foot - 24],
      [rigX, foot - 30],
      [rigX + 5, foot - 24],
    ],
    SINGLE,
  );
};

/** The rope from the pulley to the crew, and the crew pulling it */
const drawCrew = (
  pencil: Pencil,
  layout: SiteLayout,
  {pull, isRopeTight, sinceBlow}: RigState,
) => {
  const {groundY, rigX, scale, crewX, crewSize, crewGap, crewWalk} = layout;
  const top = rigTopOf(layout);
  const walkedBack = pull * crewWalk;
  const leadX = crewX + walkedBack;
  const ropeY = groundY - 16 * scale;
  const ropeEndY = groundY - 14 * scale;
  const endX = leadX + (crewSize - 1) * crewGap;
  const slack = isRopeTight ? 0 : 1;
  pencil.path(
    [
      [rigX + 6, top + 3],
      [
        mix(rigX + 6, leadX, 0.55) + slack * 5,
        mix(top, ropeY, 0.55) + slack * 7,
      ],
      [leadX, ropeY],
      [endX, ropeEndY],
      [endX + 12, groundY - 6],
      [endX + 24, groundY - 1],
    ],
    {...SINGLE, width: 1.2, wobble: 0.4},
  );
  /** How hard they pull: most as the hammer goes up, less to hold it there */
  const strainOf = () => {
    if (isRopeTight && pull > 0.02 && pull < 0.99) return 1;
    return pull > 0.9 ? 0.75 : 0.15;
  };
  const strain = strainOf();
  for (let i = 0; i < crewSize; i++) {
    const atX = leadX + i * crewGap + 5;
    const [farFoot, nearFoot] = walk((walkedBack + i * 4) / scale, 9).feet.map(
      ([footX, footY]): Point => [footX + 4 * strain, footY],
    );
    const gripY = mix(ropeY, ropeEndY, i / crewSize);
    drawBuilder(pencil, {
      at: [atX, groundY - joltFrom(sinceBlow, Math.abs(atX - rigX), 5)],
      facing: -1,
      scale,
      lean: -0.12 - 0.42 * strain,
      crouch: 1.4 * strain,
      feet: [farFoot, nearFoot],
      grip: [
        [atX - 11 * scale + 3, gripY],
        [atX - 7 * scale + 3, gripY],
      ],
      vest: CREW_VESTS[i],
    });
  }
};

/** The barrows, taking earth from the heap to the mixer and coming back empty */
const drawBarrows = (
  pencil: Pencil,
  {groundY, scale, heapX, mixerX, barrow, rigX}: SiteLayout,
  clock: number,
  sinceBlow: number,
) => {
  const {loaded, empty, headStarts} = barrow;
  const from = heapX - 42;
  const to = mixerX + 36 * scale;
  headStarts.forEach((headStart, index) => {
    const {stage, share, way} = shuttleAt(clock + headStart, {
      from,
      to,
      loadedSpeed: loaded,
      emptySpeed: empty,
    });
    /** How each stage looks: the spot, the way it faces, how far it has rolled, how full and how tipped it is */
    const STAGE_LOOK: Record<
      ShuttleStage,
      {
        atX: number;
        facing: Facing;
        distance: number;
        load: number;
        tip: number;
      }
    > = {
      [ShuttleStage.Going]: {
        atX: mix(from, to, share),
        facing: -1,
        distance: way * share,
        load: 1,
        tip: 0,
      },
      [ShuttleStage.Tipping]: {
        atX: to,
        facing: -1,
        distance: 0,
        load: 1 - progress(share, 0.2, 0.7),
        tip: Math.sin(share * Math.PI),
      },
      [ShuttleStage.Returning]: {
        atX: mix(to, from, share),
        facing: 1,
        distance: way * share,
        load: 0,
        tip: 0,
      },
      [ShuttleStage.Loading]: {
        atX: from,
        facing: 1,
        distance: 0,
        load: progress(share, 0.2, 0.9),
        tip: 0,
      },
    };
    const {atX, ...look} = STAGE_LOOK[stage];
    drawBarrow(pencil, {
      at: [atX, groundY - joltFrom(sinceBlow, Math.abs(atX - rigX), 3)],
      scale,
      vest: CREW_VESTS[index],
      ...look,
    });
    if (stage === ShuttleStage.Tipping) {
      drawFallingEarth(pencil, [atX, groundY], scale, share);
    }
  });
};

/** The two red lamps at the ends of the striped bar, glowing in turn */
const drawLamps = (
  {circle}: Pencil,
  {billboard, underBoard}: SiteLayout,
  clock: number,
) => {
  const {x: left, y: top, width, height} = billboard;
  const lampY = top + height + 6 + underBoard.lampAt;
  [left + 12, left + width - 12].forEach((lampX, index) => {
    const glow = 0.5 + 0.5 * Math.sin((clock * 0.8 + index * 0.5) * FULL_TURN);
    circle([lampX, lampY], 8, {
      width: 0,
      fill: SiteColour.Red,
      fillOpacity: 0.22 * glow,
    });
    circle([lampX, lampY], 3.2, {
      width: 1.1,
      fill: SiteColour.Red,
      fillOpacity: 0.3 + 0.7 * glow,
      hasHalo: false,
    });
  });
};

/** The diggers in the pit, throwing earth onto the heap */
const drawDiggers = (pencil: Pencil, layout: SiteLayout, clock: number) => {
  const {groundY, scale, heapX, hasSecondDigger} = layout;
  const [pitLeft] = layout.pit;
  const pitFloor = pitFloorOf(layout);
  drawDigger(pencil, clock, {
    at: [pitLeft + 34, pitFloor],
    facing: -1,
    scale,
    throwTo: {
      across: pitLeft + 34 - heapX,
      up: 30,
      down: groundY - pitFloor - 10,
    },
    vest: SiteColour.Card,
  });
  if (!hasSecondDigger) return;
  drawDigger(pencil, clock + 0.6, {
    at: [pitLeft + 74, pitFloor],
    facing: -1,
    scale,
    throwTo: {across: 52, up: 20, down: -4},
    vest: SiteColour.Blue,
  });
};

/** Draw everything that moves, as it is `clock` seconds after the building site began. */
export const drawSite = (pencil: Pencil, layout: SiteLayout, clock: number) => {
  const {groundY, scale, rigX, foremanX, mixerX, hasCrane} = layout;
  const rig = rigAt(clock);
  const {time, hammer, pull, isRopeTight, sinceBlow, blow} = rig;
  const joltAt = (atX: number) => joltFrom(sinceBlow, Math.abs(atX - rigX), 4);

  drawDrivenPiles(pencil, layout, rig);
  drawNextPile(pencil, layout, time, joltAt);
  drawHammer(pencil, layout, rig);
  drawCrew(pencil, layout, rig);
  drawSparks(pencil, [rigX, groundY - hammer + 1], sinceBlow, blow + 1);
  drawDust(pencil, [rigX, groundY], sinceBlow - 0.02, blow);
  drawForeman(
    pencil,
    [foremanX, groundY - CRATE_HEIGHT - joltAt(foremanX)],
    scale,
    isRopeTight ? pull : 0,
    sinceBlow >= 0 ? 1 - progress(sinceBlow, 0.05, 0.45) : 0,
  );
  drawDiggers(pencil, layout, clock);
  if (hasCrane) {
    pencil.atOpacity(CRANE_OPACITY, () =>
      drawCraneLoad(
        pencil,
        486 + Math.sin(clock * 0.18) * 26,
        craneOf(layout).jibY,
        Math.sin(clock * 0.7) * 0.05,
      ),
    );
  }
  drawMixer(pencil, [mixerX, groundY - 20 * scale], scale, clock);
  // In front of everything else on the ground
  drawBarrows(pencil, layout, clock, sinceBlow);
  drawLamps(pencil, layout, clock);
};
