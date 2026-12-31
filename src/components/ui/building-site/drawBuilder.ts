import {type Pencil, SiteColour} from './pencil';
import {FULL_TURN, type Point, scatter, wrap} from './siteMaths';

/** Which way something faces: right or left */
export type Facing = 1 | -1;

/** A builder's body, in units of its own size, with its feet on (0, 0) */
const BODY = {
  hipHeight: 10.7,
  back: 8.4,
  neck: 5,
  headRadius: 3.7,
  leg: 5.6,
  arm: 5.8,
};

const STANDING: readonly [Point, Point] = [
  [-2.6, 0],
  [2.6, 0],
];

interface Pose {
  /** The spot they stand on */
  at: Point;
  scale: number;
  facing?: Facing;
  /** How far they lean the way they face, in radians */
  lean?: number;
  /** How far they bend their knees */
  crouch?: number;
  /** How far a step lifts them */
  bounce?: number;
  feet?: readonly [Point, Point];
  /** Each hand, measured from the shoulder the way they face */
  hands?: readonly [Point, Point];
  /** What each hand holds on to, on the drawing: it takes the place of `hands` */
  grip?: readonly [Point, Point];
  vest?: SiteColour;
  hat?: SiteColour;
}

/** The elbow or knee, and the hand or foot, of a limb of two equal bones reaching from one spot to another. */
const bendLimb = (
  [fromX, fromY]: Point,
  [toX, toY]: Point,
  bone: number,
  bend: Facing,
): [Point, Point] => {
  const away = Math.hypot(toX - fromX, toY - fromY) || 0.001;
  // Too far to reach: the limb is straight, and stops short
  const reach = Math.min(away, bone * 2 - 0.05);
  const unitX = (toX - fromX) / away;
  const unitY = (toY - fromY) / away;
  const along = reach / 2;
  const aside = Math.sqrt(Math.max(0, bone * bone - along * along)) * bend;
  return [
    [
      fromX + unitX * along - unitY * aside,
      fromY + unitY * along + unitX * aside,
    ],
    [fromX + unitX * reach, fromY + unitY * reach],
  ];
};

/** Draw a builder: two legs, a vest, two arms, a head and a hard hat, in a gold halo. */
export const drawBuilder = (
  {context, colours, haloOpacity, atOpacity, place}: Pencil,
  {
    at,
    scale,
    facing = 1,
    lean = 0,
    crouch = 0,
    bounce = 0,
    feet = STANDING,
    hands = [
      [-1.5, 8],
      [2, 8],
    ],
    grip,
    vest = SiteColour.Card,
    hat = SiteColour.Gold,
  }: Pose,
) => {
  const [atX, atY] = at;
  const hip: Point = [0, -BODY.hipHeight + crouch - bounce];
  const [hipX, hipY] = hip;
  const shoulderX = Math.sin(lean) * BODY.back;
  const shoulderY = hipY - Math.cos(lean) * BODY.back;
  const armTop: Point = [shoulderX, shoulderY + 0.8];
  const head: Point = [
    shoulderX + Math.sin(lean) * 4.6 + 0.5,
    shoulderY - Math.cos(lean * 0.7) * BODY.neck,
  ];
  const [farHand, nearHand] = grip
    ? grip.map(([gripX, gripY]): Point => [
        ((gripX - atX) * facing) / scale,
        (gripY - atY) / scale,
      ])
    : hands.map(([handX, handY]): Point => [
        shoulderX + handX,
        shoulderY + handY,
      ]);
  const legs = feet.map(([footX, footY]) =>
    bendLimb(hip, [footX, footY - 0.4], BODY.leg, -1),
  );
  const [farLeg, nearLeg] = legs;
  const farArm = bendLimb(armTop, farHand, BODY.arm, 1);
  const nearArm = bendLimb(armTop, nearHand, BODY.arm, 1);

  const traceLimb = (from: Point, [middle, end]: [Point, Point]) => {
    context.moveTo(...from);
    context.lineTo(...middle);
    context.lineTo(...end);
  };
  const strokeBody = (colour: SiteColour, width: number, trace: () => void) => {
    context.strokeStyle = colours[colour];
    context.lineWidth = width;
    context.beginPath();
    trace();
    context.stroke();
  };
  const traceBack = () => {
    context.moveTo(hipX, hipY - 0.6);
    context.lineTo(shoulderX, shoulderY + 1);
  };

  place({at, scaleX: facing * scale}, () => {
    context.lineCap = 'round';
    context.lineJoin = 'round';
    atOpacity(haloOpacity * 0.9, () => {
      strokeBody(SiteColour.Halo, 5, () => {
        for (const leg of legs) traceLimb(hip, leg);
        for (const arm of [farArm, nearArm])
          traceLimb([shoulderX, shoulderY], arm);
        context.moveTo(...hip);
        context.lineTo(shoulderX, shoulderY);
      });
      strokeBody(SiteColour.Halo, 5, () =>
        context.arc(...head, 4.6, 0, FULL_TURN),
      );
    });

    strokeBody(SiteColour.Line, 1.5, () => {
      traceLimb(armTop, farArm);
      traceLimb(hip, farLeg);
    });
    // The back is an outline with the vest inside it
    strokeBody(SiteColour.Line, 6, traceBack);
    strokeBody(vest, 3.6, traceBack);
    strokeBody(SiteColour.Line, 1.7, () => {
      traceLimb(hip, nearLeg);
      // Both boots
      for (const [, [footX, footY]] of legs) {
        context.moveTo(footX, footY);
        context.lineTo(footX + 1.8, footY);
      }
    });

    place({at: head, turn: lean * 0.45}, () => {
      context.fillStyle = colours[SiteColour.Card];
      strokeBody(SiteColour.Line, 1.3, () => {
        context.arc(0, 0, BODY.headRadius, 0, FULL_TURN);
        context.fill();
      });
      // The eye
      context.fillStyle = colours[SiteColour.Line];
      context.beginPath();
      context.arc(1.9, 0.5, 0.65, 0, FULL_TURN);
      context.fill();
      // The hard hat, then its brim
      context.fillStyle = colours[hat];
      strokeBody(SiteColour.Line, 1.1, () => {
        context.arc(-0.1, -1, 4.1, Math.PI, 0);
        context.closePath();
        context.fill();
      });
      strokeBody(SiteColour.Line, 1.1, () => {
        context.moveTo(-4.4, -1);
        context.lineTo(6, -1);
      });
    });

    strokeBody(SiteColour.Line, 1.6, () => traceLimb(armTop, nearArm));
  });
};

/** A builder's feet, bounce and swinging arms after walking `distance`: a foot on the ground never slides. */
export const walk = (distance: number, stride = 10) => {
  const step = distance / (2 * stride);
  const footAt = (stage: number): Point => {
    const share = wrap(stage, 1);
    if (share < 0.5) return [stride * (0.5 - 2 * share), 0];
    const lifted = (share - 0.5) * 2;
    return [stride * (lifted - 0.5), -3.4 * Math.sin(Math.PI * lifted)];
  };
  const swing = Math.sin(step * FULL_TURN);
  const feet: [Point, Point] = [footAt(step + 0.5), footAt(step)];
  return {feet, bounce: Math.abs(swing) * 1.1, swing};
};

/** Draw a builder running with nothing in their hands, after `distance`. */
export const drawRunner = (
  pencil: Pencil,
  distance: number,
  pose: Pick<Pose, 'at' | 'scale' | 'facing' | 'vest'>,
) => {
  const {swing, ...steps} = walk(distance / pose.scale, 11);
  drawBuilder(pencil, {
    lean: 0.2,
    hands: [
      [-swing * 6, 6.5],
      [swing * 6 + 1, 6.5],
    ],
    ...steps,
    ...pose,
  });
};

/** How high a builder is, jumping for joy: each one in their own time */
export const jumpHeight = (time: number, builder: number) => {
  const share = wrap(time * 1.9 + scatter(builder * 3.1), 1);
  return 5 * 4 * share * (1 - share);
};
