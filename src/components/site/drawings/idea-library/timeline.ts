/**
 * When everything in the Ideas Library drawing moves, in seconds from the
 * start of each loop. A round lasts 11.4 seconds; the drawing holds its
 * last frame for two, then everything that moved fades out together and the
 * loop starts again.
 */
import {fadeMotion} from '../common/movingDrawing';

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
  /** The sheet shows where the idea was, folds shut on its crease, opens as a plane, and flies */
  sheetShows: 0.8,
  fold: 0.95,
  foldedShut: 1.25,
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

/**
 * An opacity that shows from `from` to `to`, fading in and out over `fade`:
 * a part still shown when the last frame ends fades with the rest.
 */
export const shownBetween = (from: number, to = FADE_OUT, fade = 0.2) =>
  fadeMotion(
    [0, 0, 1, 1, 0, 0],
    [0, from, from + fade, to, to + fade, PLAY_LENGTH],
  );
