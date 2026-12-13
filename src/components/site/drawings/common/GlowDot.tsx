interface GlowDotProps {
  /** The dot's fill, a literal class */
  dotClassName: string;
  /** The glow's fill and its softness, a literal class */
  glowClassName: string;
}

/** The dot's radius, and its glow's */
const DOT_RADIUS = 3.3;
const GLOW_RADIUS = 6.5;

/**
 * A small dot with a soft glow of its own colour around it, drawn about the
 * origin, such as a signal on a line or an idea that pops up: a drawing
 * moves it where it goes.
 */
export const GlowDot = ({dotClassName, glowClassName}: GlowDotProps) => (
  <>
    <circle className={glowClassName} r={GLOW_RADIUS} />
    <circle className={dotClassName} r={DOT_RADIUS} />
  </>
);
