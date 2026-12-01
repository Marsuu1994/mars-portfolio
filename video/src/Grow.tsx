import type {ReactNode} from 'react';

interface GrowProps {
  /** How much of its content's height the wrapper takes, from 0 to 1. */
  shown: number;
  /** The flex gap above the wrapper, taken back as it shrinks to nothing. */
  gap: number;
  children: ReactNode;
}

/**
 * A wrapper whose height follows `shown` without measuring its content: a
 * one-row grid whose row is `shown`fr of the content's height. Its siblings
 * slide into the space it gives up, or out of the space it takes.
 */
export const Grow = ({shown, gap, children}: GrowProps) => (
  <div
    style={{
      display: 'grid',
      gridTemplateRows: `${shown}fr`,
      // Its height is the animation's, never squeezed by an overflowing parent.
      flexShrink: 0,
      marginTop: -gap * (1 - shown),
    }}
  >
    {/* A flex column like its parent, so the children's alignSelf still holds. */}
    <div
      style={{
        minHeight: 0,
        overflow: shown < 1 ? 'hidden' : 'visible',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {children}
    </div>
  </div>
);
