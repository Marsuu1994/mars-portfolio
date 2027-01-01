import type {SiteLayoutKind} from './constants';
import type {SitePalette} from './pencil';

/**
 * The messages between the page's main thread and the worker that draws the
 * building site's moving parts. The worker can't read the page, so the main
 * thread tells it the size, the theme's colours and when to play.
 */

/** The canvas's size, and the layout drawn on it */
export interface SiteView {
  /** The canvas's size in its own pixels */
  pixelWidth: number;
  pixelHeight: number;
  layoutKind: SiteLayoutKind;
}

/** How the building site shows */
export enum SiteMode {
  Playing = 'playing',
  /** It stands where it is, and goes on from there (spec MO-1, MO-2, A1) */
  Paused = 'paused',
  /** Reduced motion: one picture that never moves (`design/specs/common/reduced-motion.md › RM-1-1`) */
  Still = 'still',
}

/** What the main thread tells the worker */
export enum ToBuildingSiteWorker {
  /** The canvas, handed over once, with what the worker needs to draw */
  Start = 'start',
  Resize = 'resize',
  Theme = 'theme',
  Mode = 'mode',
  /** Tests only: move the clock on by some seconds, and send back where it stands */
  Clock = 'clock',
}

export type ToBuildingSiteWorkerMessage =
  | {
      type: ToBuildingSiteWorker.Start;
      canvas: OffscreenCanvas;
      view: SiteView;
      palette: SitePalette;
    }
  | {type: ToBuildingSiteWorker.Resize; view: SiteView}
  | {type: ToBuildingSiteWorker.Theme; palette: SitePalette}
  | {type: ToBuildingSiteWorker.Mode; mode: SiteMode}
  | {type: ToBuildingSiteWorker.Clock; moveOn: number};

/** The worker's one answer, to a `Clock` message: where the clock stands, in seconds */
export interface BuildingSiteClock {
  clock: number;
}
