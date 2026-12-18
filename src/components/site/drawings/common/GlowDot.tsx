import type {Pen} from './firmLine';
import {Shape} from './Shape';

interface GlowDotProps {
  /** The dot's pen: its fill */
  dotPen: Pen;
  /** The glow's pen: its fill and its softness */
  glowPen: Pen;
}

/** The dot's radius, and its glow's */
const DOT_RADIUS = 3.3;
const GLOW_RADIUS = 6.5;

/**
 * A small dot with a soft glow of its own colour around it, drawn about the
 * origin, such as a signal on a line or an idea that pops up: a drawing
 * moves it where it goes.
 */
export const GlowDot = ({dotPen, glowPen}: GlowDotProps) => (
  <>
    <Shape as="circle" pen={glowPen} r={GLOW_RADIUS} />
    <Shape as="circle" pen={dotPen} r={DOT_RADIUS} />
  </>
);
