/**
 * What the drawings that move share: the two ways such a drawing is drawn,
 * and the SMIL timing every one of its animations takes. Every animation
 * runs over the whole play, from one start, and repeats with it, so they
 * stay in step.
 */

/** The two ways a drawing that moves is drawn */
export enum SceneKind {
  /** The drawing that plays: drawn on its first frame, with its animations */
  Playing = 'playing',
  /** The still frame shown under reduced motion */
  Still = 'still',
}

/** Whether a kind of drawing moves: only the playing one carries animations */
export const isPlaying = (kind: SceneKind) => {
  switch (kind) {
    case SceneKind.Playing:
      return true;
    case SceneKind.Still:
      return false;
    default: {
      const unhandled: never = kind;
      throw new Error(`Unknown scene kind: ${String(unhandled)}`);
    }
  }
};

/**
 * A SMIL animation's timing over one play: it waits until the drawing starts
 * it (`DrawingPlayer`), then repeats for as long as the drawing plays.
 */
export const smilTiming = (playLength: number) => ({
  begin: 'indefinite',
  dur: `${playLength}s`,
  repeatCount: 'indefinite',
});

/** Moments in seconds, as SMIL key times: shares of the play, from 0 */
export const keyTimesOf = (moments: readonly number[], playLength: number) =>
  moments.map(moment => (moment / playLength).toFixed(4)).join(';');
