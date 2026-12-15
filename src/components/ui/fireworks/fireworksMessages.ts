import type {Area, Pane} from './fireworkGeometry';

/**
 * The messages between the page's main thread and the worker that draws the
 * fireworks. The worker can't read the page, so the main thread tells it
 * everything about the page the fireworks need.
 */

/** The window, as the fireworks need it: sent at the start and on every resize */
export interface FireworksViewport {
  /** The window's size in CSS pixels */
  width: number;
  height: number;
  /** Canvas pixels per CSS pixel */
  pixelRatio: number;
  /** Whether the window is desktop-wide, where fireworks keep to the sheet's margins */
  isDesktop: boolean;
  /** The sheet's left and right edges in the window */
  sheetLeft: number;
  sheetRight: number;
  /** The stretch of the window each canvas covers, in the canvases' order */
  panes: Pane[];
}

/** Where the page stands, read when fireworks go off: in page coordinates */
export interface FireworksLayout {
  scrollY: number;
  pageHeight: number;
  /** On a phone, the areas fireworks keep clear of (spec FW-7-2); none on desktop */
  avoid: Area[];
}

/** What the main thread tells the worker */
export enum ToFireworksWorker {
  /** The canvases, handed over once, with all the worker needs to start */
  Start = 'start',
  Resize = 'resize',
  Scroll = 'scroll',
  /** The page's layout, in answer to the worker asking for it */
  Layout = 'layout',
  Theme = 'theme',
  /** The window is focused: the fireworks carry on */
  Play = 'play',
  /** The window lost focus: the fireworks stand where they are */
  Stand = 'stand',
  /** Tests only: send back what each canvas shows now */
  Snapshot = 'snapshot',
}

/** What the worker tells the main thread */
export enum FromFireworksWorker {
  /** Fireworks are about to go off: send the page's layout */
  NeedLayout = 'needLayout',
  /** What each canvas shows, in answer to a snapshot */
  Snapshot = 'snapshot',
}

export type ToFireworksWorkerMessage =
  | {
      type: ToFireworksWorker.Start;
      canvases: OffscreenCanvas[];
      /** Reduced motion: still fireworks cover the whole page */
      still: boolean;
      isInk: boolean;
      viewport: FireworksViewport;
      layout: FireworksLayout;
    }
  | {
      type: ToFireworksWorker.Resize;
      viewport: FireworksViewport;
      layout: FireworksLayout;
    }
  | {type: ToFireworksWorker.Scroll; scrollY: number}
  | {type: ToFireworksWorker.Layout; layout: FireworksLayout}
  | {type: ToFireworksWorker.Theme; isInk: boolean}
  | {type: ToFireworksWorker.Play}
  | {type: ToFireworksWorker.Stand}
  | {type: ToFireworksWorker.Snapshot; id: number};

export type FromFireworksWorkerMessage =
  | {type: FromFireworksWorker.NeedLayout}
  | {
      type: FromFireworksWorker.Snapshot;
      id: number;
      /** Each canvas's picture, in the canvases' order; null for a canvas with no pixels */
      frames: (ImageBitmap | null)[];
    };
