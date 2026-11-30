import {AbsoluteFill} from 'remotion';
import {BACKDROP} from './constants';

/**
 * A stand-in for the blurred desk photo behind the devices: soft light, a
 * plant and the desk's shadow, blurred. Spike Q7 picks the real photo, which
 * goes in public/ and is drawn here with <Img> under the same blur.
 */
export const Backdrop = () => (
  <AbsoluteFill style={{background: BACKDROP.base, overflow: 'hidden'}}>
    <AbsoluteFill
      style={{
        inset: '-12%',
        filter: 'blur(40px) saturate(0.9)',
        background: [
          `radial-gradient(40% 35% at 82% 18%, ${BACKDROP.light}, transparent 70%)`,
          `radial-gradient(30% 40% at 10% 25%, ${BACKDROP.plant}, transparent 70%)`,
          `radial-gradient(45% 30% at 30% 95%, ${BACKDROP.shadow}, transparent 70%)`,
          `linear-gradient(180deg, ${BACKDROP.top}, ${BACKDROP.bottom})`,
        ].join(', '),
      }}
    />
  </AbsoluteFill>
);
