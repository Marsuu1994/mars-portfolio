/** What the builders work with: each a part of the drawing, in the site's pencil. */
import {type Facing, drawBuilder, walk} from './drawBuilder';
import {type Pencil, QUIET, SINGLE, SiteColour} from './pencil';
import {
  FULL_TURN,
  type Point,
  clamp,
  easeInOut,
  easeOut,
  mix,
  progress,
  scatter,
  wrap,
} from './siteMaths';

/** A grey line or stone with no halo: what lies in the ground, or flies through the air */
const EARTH = {width: 0.9, hasHalo: false};
const CLOD = {...EARTH, colour: SiteColour.Muted, fill: SiteColour.Wash};

interface Barrow {
  at: Point;
  facing: Facing;
  scale: number;
  /** How far it has rolled since it set off; 0 stands */
  distance: number;
  /** How full it is, from 0 to 1 */
  load: number;
  /** How far it is tipped, from 0 to 1 */
  tip: number;
  vest: SiteColour;
}

/** Draw a wheelbarrow and the builder behind it. */
export const drawBarrow = (
  pencil: Pencil,
  {at, facing, scale, distance, load, tip, vest}: Barrow,
) => {
  const {place, path, line, circle} = pencil;
  const [atX, atY] = at;
  const isRolling = distance > 0;
  const roll = distance / scale / 4.2;
  const sway = Math.sin(distance * 0.35) * 0.015;
  place({at, scaleX: facing * scale}, () =>
    place({at: [27, -4], turn: tip * 0.95 + sway}, () => {
      if (load > 0) {
        path(
          [
            [-15, -10],
            [-10, -10 - 5 * load],
            [-4, -10 - 8 * load],
            [3, -10 - 5 * load],
            [6, -11],
          ],
          {fill: SiteColour.Wash, width: 1.1, seed: 4, isClosed: true},
        );
      }
      path(
        [
          [-18, -11],
          [8, -12],
          [2, -3],
          [-12, -3],
        ],
        {fill: SiteColour.Card, isClosed: true, seed: 2},
      );
      line([-12, -5], [-25, -8.5], {seed: 3});
      // The leg it rests on when it stands
      if (!isRolling) line([-11, -3], [-13, 4], {seed: 6});
      circle([0, 0], 4, {fill: SiteColour.Card});
      const spoke: Point = [Math.cos(roll) * 4, Math.sin(roll) * 4];
      line(spoke, [-spoke[0], -spoke[1]], {...QUIET, width: 0.9});
    }),
  );
  const handleX = 3 + tip * 5;
  const handleY = atY - (12.5 + tip * 12) * scale;
  const {feet, bounce} = walk(distance / scale, 11);
  drawBuilder(pencil, {
    at,
    facing,
    scale,
    lean: 0.28 + tip * 0.15,
    ...(isRolling && {feet, bounce}),
    grip: [
      [atX + facing * (handleX - 1) * scale, handleY],
      [atX + facing * handleX * scale, handleY],
    ],
    vest,
  });
};

/** How long one shovelful takes */
const DIG_SECONDS = 1.25;

interface Digger {
  at: Point;
  facing: Facing;
  scale: number;
  /** Where the earth flies: how far, how high on the way, and how far below its start it lands */
  throwTo: {across: number; up: number; down: number};
  vest: SiteColour;
}

/** Draw a builder digging: the shovel goes in, comes up and throws, over and over. */
export const drawDigger = (
  pencil: Pencil,
  time: number,
  {at, facing, scale, throwTo, vest}: Digger,
) => {
  const {place, line, path, circle} = pencil;
  const [atX, atY] = at;
  const share = wrap(time, DIG_SECONDS) / DIG_SECONDS;
  const digging =
    easeInOut(progress(share, 0, 0.3)) - easeInOut(progress(share, 0.3, 0.62));
  const throwing = progress(share, 0.55, 0.72) * (1 - progress(share, 0.78, 1));
  /** The shovel's shaft, from its top to where the lower hand holds it, in the builder's own units */
  const top: Point = [
    mix(0.5, 4, digging) - throwing,
    mix(-16, -13, digging) - throwing,
  ];
  const low: Point = [
    mix(8, 10, digging) + throwing,
    mix(-9, -3.4, digging) - throwing * 11,
  ];
  const [topX, topY] = top;
  const [lowX, lowY] = low;
  const blade: Point = [
    lowX + (lowX - topX) * 0.85,
    lowY + (lowY - topY) * 0.85,
  ];
  const [bladeX, bladeY] = blade;
  place({at, scaleX: facing * scale}, () => {
    line(top, blade, {...SINGLE, width: 1.4});
    place({at: blade, turn: Math.atan2(bladeY - topY, bladeX - topX)}, () => {
      path(
        [
          [0, -2.4],
          [6, -2],
          [7.5, 0],
          [6, 2],
          [0, 2.4],
        ],
        {...SINGLE, fill: SiteColour.Card, isClosed: true, width: 1.1},
      );
      const isCarrying = share > 0.25 && share < 0.66;
      if (isCarrying) circle([4, -2.5], 2.6, {...EARTH, fill: SiteColour.Wash});
    });
  });
  const onDrawing = ([handX, handY]: Point): Point => [
    atX + facing * handX * scale,
    atY + handY * scale,
  ];
  drawBuilder(pencil, {
    at,
    facing,
    scale,
    lean: 0.25 + digging * 0.55 - throwing * 0.5,
    crouch: digging * 2,
    feet: [
      [-4, 0],
      [4, 0],
    ],
    grip: [onDrawing(top), onDrawing(low)],
    vest,
  });

  const flight = progress(share, 0.66, 1);
  if (flight === 0 || flight === 1) return;
  const {across, up, down} = throwTo;
  for (let i = 0; i < 4; i++) {
    const flown = clamp(flight * 1.1 - i * 0.03);
    circle(
      [
        atX + facing * mix(10, across + i * 2.5, flown),
        atY -
          22 * scale -
          up * 4 * flown * (1 - flown) +
          (22 * scale + down) * flown,
      ],
      1.5 - i * 0.2,
      CLOD,
    );
  }
};

/** Draw the foreman: shouting through a megaphone, one arm beating time. */
export const drawForeman = (
  pencil: Pencil,
  at: Point,
  scale: number,
  /** How high the arm is, from 0 to 1 */
  armRaised: number,
  /** How loud the shout is, from 0 to 1 */
  shout: number,
) => {
  const {place, path, line} = pencil;
  const arm = -0.5 - armRaised * 1.5;
  drawBuilder(pencil, {
    at,
    scale,
    hat: SiteColour.Red,
    vest: SiteColour.Red,
    lean: 0.06,
    feet: [
      [-3, 0],
      [3, 0],
    ],
    hands: [
      [Math.cos(arm) * -8, Math.sin(arm) * 9],
      [7, -4],
    ],
  });
  place({at, scaleX: scale}, () => {
    path(
      [
        [7, -24.5],
        [14, -28],
        [14, -19.5],
        [7, -22.5],
      ],
      {fill: SiteColour.Card, isClosed: true, width: 1.2},
    );
    if (shout === 0) return;
    for (const angle of [-0.45, 0, 0.45]) {
      const ray = (reachX: number, reachY: number): Point => [
        17 + Math.cos(angle) * reachX,
        -23.8 + Math.sin(angle) * reachY,
      ];
      line(ray(1, 7), ray(4 + 3 * shout, 7 + 6 * shout), {
        ...QUIET,
        colour: SiteColour.Red,
        opacity: shout,
      });
    }
  });
};

const SPARK_SECONDS = 0.5;
const SPARK_COUNT = 9;

/** Draw the red sparks a blow throws up, `age` seconds after it. */
export const drawSparks = (
  {line, atOpacity}: Pencil,
  [centerX, centerY]: Point,
  age: number,
  seed: number,
) => {
  if (age < 0 || age > SPARK_SECONDS) return;
  const share = age / SPARK_SECONDS;
  const flown = easeOut(share);
  const length = 5 * (1 - share) + 1;
  atOpacity(1 - share, () => {
    for (let i = 0; i < SPARK_COUNT; i++) {
      const angle =
        mix(Math.PI * 0.95, FULL_TURN * 1.02, (i + 0.5) / SPARK_COUNT) +
        (scatter(seed + i) - 0.5) * 0.3;
      const reach = 30 * (0.6 + scatter(seed + i * 3) * 0.6);
      const spotAt = (distance: number): Point => [
        centerX + Math.cos(angle) * distance,
        centerY + Math.sin(angle) * distance * 0.8,
      ];
      const near = 6 + reach * flown;
      line(spotAt(near), spotAt(near + length), {
        ...SINGLE,
        width: 1.2,
        colour: SiteColour.Red,
      });
    }
  });
};

const DUST_SECONDS = 0.7;
const DUST_PUFFS = 6;

/** Draw the dust a blow raises along the ground, `age` seconds after it. */
export const drawDust = (
  {circle, atOpacity}: Pencil,
  [centerX, groundY]: Point,
  age: number,
  seed: number,
) => {
  if (age < 0 || age > DUST_SECONDS) return;
  const share = age / DUST_SECONDS;
  const flown = easeOut(share);
  atOpacity((1 - share) * 0.8, () => {
    for (let i = 0; i < DUST_PUFFS; i++) {
      const side = i % 2 ? 1 : -1;
      const away = (8 + scatter(seed + i * 5) * 44) * flown;
      circle(
        [centerX + side * away, groundY - 2 - scatter(i) * 7 * flown],
        2 + 4 * flown * scatter(seed + i),
        {width: 1, colour: SiteColour.Muted, hasHalo: false},
      );
    }
  });
};

/** Draw earth falling out of a tipped barrow, `share` of the way through its stop. */
export const drawFallingEarth = (
  {circle}: Pencil,
  [barrowX, groundY]: Point,
  scale: number,
  share: number,
) => {
  for (let i = 0; i < 6; i++) {
    const fallen = progress(share, 0.2 + i * 0.06, 0.6 + i * 0.06);
    if (fallen === 0 || fallen === 1) continue;
    circle(
      [barrowX - (30 + i * 2) * scale, groundY - 12 * (1 - fallen * fallen)],
      1.6,
      CLOD,
    );
  }
};

/** Draw the concrete mixer's drum, turning on its frame. */
export const drawMixer = (
  {place, path, line}: Pencil,
  at: Point,
  scale: number,
  time: number,
) =>
  place({at, turn: -0.45 + Math.sin(time * 22) * 0.012, scaleX: scale}, () => {
    path(
      [
        [-13, -8],
        [4, -11],
        [15, -6],
        [15, 6],
        [4, 11],
        [-13, 8],
      ],
      {fill: SiteColour.Card, isClosed: true, seed: 3},
    );
    // Its ribs come round from the top to the bottom
    for (let i = 0; i < 3; i++) {
      const share = wrap(time * 0.7 + i / 3, 1);
      const down = mix(-10, 10, share);
      line([-10, down * 0.75], [11, down * 0.85], {
        ...QUIET,
        width: 1,
        colour: SiteColour.Muted,
        opacity: Math.sin(share * Math.PI),
      });
    }
  });

/** Draw the beam the crane carries, hanging from its hook. */
export const drawCraneLoad = (
  {place, rect, line, path}: Pencil,
  hookX: number,
  jibY: number,
  sway: number,
) => {
  const hangY = jibY + 16;
  rect([hookX - 6, jibY - 1], 12, 5, {fill: SiteColour.Card, width: 1.1});
  line([hookX, jibY + 4], [hookX, hangY], {...SINGLE, width: 1, wobble: 0.1});
  place({at: [hookX, hangY], turn: sway}, () => {
    line([0, 0], [0, 30], {...SINGLE, width: 1});
    path(
      [
        [-22, 42],
        [0, 30],
        [22, 42],
      ],
      {...SINGLE, width: 1},
    );
    rect([-26, 42], 52, 6, {fill: SiteColour.Wash});
  });
};
