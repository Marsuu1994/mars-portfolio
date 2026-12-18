import {Theme, readTheme, subscribeToTheme} from '../theme/currentTheme';
import {FIREWORKS_SHEET_SELECTOR, MAX_PIXEL_RATIO} from './constants';
import {REDUCED_MOTION_QUERY} from '../motion';
import {DESKTOP_QUERY} from '../screens';
import {canvasPanes} from './fireworkGeometry';
import {watchFireworksLayout} from './fireworksLayout';
import {
  type FireworksLayout,
  type FireworksViewport,
  FromFireworksWorker,
  type FromFireworksWorkerMessage,
  ToFireworksWorker,
  type ToFireworksWorkerMessage,
} from './fireworksMessages';

/** A worker drawing on a set of canvases, which keeps them for as long as it lives */
interface Session {
  worker: Worker;
  /** The timer that ends the worker once the fireworks are stopped, unless they start again first */
  ending?: ReturnType<typeof setTimeout>;
  /** Snapshots asked for and not yet sent back, by id */
  snapshots: Map<number, (frames: (ImageBitmap | null)[]) => void>;
}

/**
 * Each canvas can be handed to a worker only once, but React's StrictMode
 * stops the fireworks and starts them again on the same canvases. A worker
 * outlives its stop by a moment: started again on the same canvases, the
 * fireworks keep it.
 */
const sessions = new WeakMap<HTMLCanvasElement, Session>();
/** The session drawing now, which tests read the canvases' pictures from */
let current: Session | undefined;
let nextSnapshotId = 0;

const post = (
  {worker}: Session,
  message: ToFireworksWorkerMessage,
  transfer: Transferable[] = [],
) => worker.postMessage(message, transfer);

const readViewport = (): FireworksViewport => {
  const {devicePixelRatio, innerWidth: width, innerHeight: height} = window;
  const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
  const {left: sheetLeft = 0, right: sheetRight = width} =
    document.querySelector(FIREWORKS_SHEET_SELECTOR)?.getBoundingClientRect() ??
    {};
  return {
    width,
    height,
    pixelRatio: Math.min(MAX_PIXEL_RATIO, devicePixelRatio || 1),
    isDesktop,
    sheetLeft,
    sheetRight,
    panes: canvasPanes({
      isDesktop,
      viewportWidth: width,
      sheetLeft,
      sheetRight,
    }),
  };
};

const isInk = () => readTheme() === Theme.Ink;

/** Place each canvas over the pane of the window it covers. */
const placeCanvases = (
  canvases: HTMLCanvasElement[],
  {panes}: FireworksViewport,
) => {
  canvases.forEach(({style}, index) => {
    const {left, right} = panes[index] ?? {left: 0, right: 0};
    style.left = `${left}px`;
    style.width = `${Math.max(0, right - left)}px`;
  });
};

/** Hand the canvases to a new worker, which starts the fireworks on them. */
const startSession = (
  canvases: HTMLCanvasElement[],
  viewport: FireworksViewport,
  layout: FireworksLayout,
): Session => {
  const worker = new Worker(new URL('./fireworks.worker.ts', import.meta.url), {
    type: 'module',
  });
  const session: Session = {worker, snapshots: new Map()};
  const offscreen = canvases.map(canvas => canvas.transferControlToOffscreen());
  post(
    session,
    {
      type: ToFireworksWorker.Start,
      canvases: offscreen,
      still: window.matchMedia(REDUCED_MOTION_QUERY).matches,
      isInk: isInk(),
      viewport,
      layout,
    },
    offscreen,
  );
  for (const canvas of canvases) sessions.set(canvas, session);
  return session;
};

/**
 * Runs the pencil fireworks on `canvases` until the returned function stops
 * them. A worker draws them (fireworks.worker.ts), so neither drawing them
 * nor handing the canvases to the compositor runs on the page's main thread;
 * the page tells the worker what it can't read itself: the window, the
 * sheet's margins, the elements to keep off on a phone, the scroll, the
 * theme, and whether the window is focused.
 */
export const startFireworks = (canvases: HTMLCanvasElement[]) => {
  if (
    canvases.length === 0 ||
    typeof Worker === 'undefined' ||
    !('transferControlToOffscreen' in canvases[0])
  ) {
    return () => {};
  }
  const viewport = readViewport();
  placeCanvases(canvases, viewport);
  const layout = watchFireworksLayout();
  const kept = sessions.get(canvases[0]);
  if (kept) clearTimeout(kept.ending);
  const session = kept ?? startSession(canvases, viewport, layout.read());
  current = session;
  const {worker, snapshots} = session;

  const resize = () => {
    const next = readViewport();
    placeCanvases(canvases, next);
    layout.forget();
    post(session, {
      type: ToFireworksWorker.Resize,
      viewport: next,
      layout: layout.read(),
    });
  };
  /**
   * A known trade-off: the canvases are fixed to the window, and the worker
   * draws the fireworks again at each scroll it is told of, which reaches it
   * a frame or more after the browser has moved the page. So the fireworks
   * trail the page a little while it scrolls, which shows most in an
   * iPhone's momentum scrolling. Keeping them exactly in step would mean
   * canvases that scroll with the page itself, which isn't worth it for a
   * background.
   */
  const scroll = () => {
    const {scrollY} = window;
    layout.scrolled(scrollY);
    post(session, {type: ToFireworksWorker.Scroll, scrollY});
  };
  const play = () => post(session, {type: ToFireworksWorker.Play});
  const stand = () => post(session, {type: ToFireworksWorker.Stand});
  const answer = ({data}: MessageEvent<FromFireworksWorkerMessage>) => {
    switch (data.type) {
      case FromFireworksWorker.NeedLayout:
        post(session, {type: ToFireworksWorker.Layout, layout: layout.read()});
        return;
      case FromFireworksWorker.Snapshot:
        snapshots.get(data.id)?.(data.frames);
        snapshots.delete(data.id);
        return;
      default: {
        const unhandled: never = data;
        throw new Error(`Unhandled fireworks message: ${String(unhandled)}`);
      }
    }
  };

  // Started again on a kept worker: anything that changed meanwhile
  if (kept) {
    resize();
    post(session, {type: ToFireworksWorker.Theme, isInk: isInk()});
  }
  const unsubscribe = subscribeToTheme(() =>
    post(session, {type: ToFireworksWorker.Theme, isInk: isInk()}),
  );
  worker.addEventListener('message', answer);
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', scroll, {passive: true});
  window.addEventListener('focus', play);
  window.addEventListener('blur', stand);

  return () => {
    layout.stop();
    unsubscribe();
    worker.removeEventListener('message', answer);
    window.removeEventListener('resize', resize);
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('focus', play);
    window.removeEventListener('blur', stand);
    session.ending = setTimeout(() => {
      worker.terminate();
      for (const canvas of canvases) sessions.delete(canvas);
      if (current === session) current = undefined;
    });
  };
};

/**
 * Tests only: what each canvas shows now, in the canvases' order, read from
 * the worker that draws them; null for a canvas with no pixels.
 */
export const readFireworksFrames = (): Promise<(ImageBitmap | null)[]> => {
  const session = current;
  if (!session) return Promise.resolve([]);
  const id = nextSnapshotId++;
  return new Promise(resolve => {
    session.snapshots.set(id, resolve);
    post(session, {type: ToFireworksWorker.Snapshot, id});
  });
};
