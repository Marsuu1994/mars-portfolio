/**
 * When everything in the Ideas Library drawing moves, in seconds from the
 * start of each loop, and the SMIL timing each moving part takes (spec
 * MO-2, MO-3). A round lasts 11.4 seconds; the drawing holds its last frame
 * for two, then everything that moved fades out together and the loop
 * starts again.
 */
import {keyTimesOf, smilTiming} from '../../common/movingDrawing';

/** One loop: a round, its last frame held, and the fade */
export const PLAY_LENGTH = 13.8;
/** When the last frame stops being held and fades out */
export const FADE_OUT = 13.4;

/** When each step of a round happens */
export const AT = {
  /** The idea pops up, peaks, settles and is gone */
  ideaPops: 0.05,
  ideaPeaks: 0.3,
  ideaSettles: 0.45,
  ideaShrinks: 0.85,
  ideaGone: 1.1,
  /** Its rays show, and go */
  raysShow: 0.2,
  raysGo: 0.6,
  /** The sheet shows where the idea was, folds, and flies */
  sheetShows: 0.8,
  fold: 0.95,
  folded: 1.55,
  takeOff: 1.6,
  /** The plane lands in the inbox */
  landing: 3.2,
  /** The card rises out of the tray, is out of it, and settles on the desk */
  lift: 4.2,
  out: 4.45,
  onDesk: 4.9,
  /** Claude shows by the desk */
  claude: 4.3,
  /** Claude writes the number, then puts the tag on */
  write: 5,
  tag: 5.6,
  /** The card moves to the shelf, and is filed */
  file: 5.8,
  filed: 7,
  /** The search box shows */
  query: 7.8,
  /** The spine is found, and pulled out */
  found: 8.8,
  pull: 9.2,
  pulled: 10.2,
  /** The red dot reaches me */
  home: 11,
};

/** Every move eases in and out */
const EASE = '0.45 0 0.2 1';

/**
 * A SMIL animation of `values`, reached at `moments` and eased between
 * them, over the loop.
 */
export const eased = (
  values: readonly (number | string)[],
  moments: readonly number[],
) => ({
  ...smilTiming(PLAY_LENGTH),
  values: values.join(';'),
  keyTimes: keyTimesOf(moments, PLAY_LENGTH),
  calcMode: 'spline',
  keySplines: Array.from({length: moments.length - 1}, () => EASE).join(';'),
});

/** A path's points along it, reached at `moments`: SMIL `keyPoints` for an `animateMotion` */
export const easedAlong = (
  points: readonly number[],
  moments: readonly number[],
) => {
  const {values, ...timing} = eased(points, moments);
  return {...timing, keyPoints: values};
};

/**
 * An opacity that shows from `from` to `to`, fading in and out over `fade`:
 * a part still shown when the last frame ends fades with the rest.
 */
export const shownBetween = (from: number, to = FADE_OUT, fade = 0.2) =>
  eased([0, 0, 1, 1, 0, 0], [0, from, from + fade, to, to + fade, PLAY_LENGTH]);
