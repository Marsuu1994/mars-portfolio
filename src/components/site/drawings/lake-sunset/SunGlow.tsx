import {HALO_STROKE_CLASS} from '../common/firmLine';
import {SUN} from './geometry';

/** How many rings the glow is drawn in: with a firm line's eight, each ring's edge would show at this size */
const RINGS = 30;
/** The glow's widest ring, and the thinnest's start, as strokes on the sun's edge */
const WIDEST = 85;
const THINNEST = 1.9;
/** How strongly a ring shows: the widest, what the thinnest adds, and how fast it grows toward the edge */
const STRENGTH = {faintest: 0.004, gain: 0.05, curve: 2.2};

/** Each ring's stroke, from the widest and faintest in */
const GLOW_RINGS = Array.from({length: RINGS}, (_, index) => {
  const inward = index / RINGS;
  const {faintest, gain, curve} = STRENGTH;
  return {
    strokeWidth: THINNEST + WIDEST * (1 - inward),
    opacity: faintest + gain * Math.pow(inward, curve),
  };
});

/** The gold around the sun, in many thin rings, each a little stronger than the one outside it */
export const SunGlow = () =>
  GLOW_RINGS.map(({strokeWidth, opacity}) => (
    <circle
      key={strokeWidth}
      cx={SUN.x}
      cy={SUN.y}
      r={SUN.radius}
      className={HALO_STROKE_CLASS}
      strokeWidth={strokeWidth}
      strokeOpacity={opacity}
    />
  ));
