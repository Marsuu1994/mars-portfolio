import {Theme, readTheme, subscribeToTheme} from '../theme/currentTheme';
import {canDrawInWorker} from '../workerCanvas';
import {
  type BuildingSiteClock,
  type SiteMode,
  type SiteView,
  ToBuildingSiteWorker,
  type ToBuildingSiteWorkerMessage,
} from './buildingSiteMessages';
import {
  MAX_PIXEL_RATIO,
  SITE_LAYOUT,
  SiteLayoutKind,
  WIDE_FROM,
} from './constants';
import {type SiteFonts, drawBackdrop} from './drawBackdrop';
import {SiteColour, type SitePalette, createPencil} from './pencil';

/** The theme's variable behind each of the building site's colours */
const COLOUR_VARIABLE: Record<SiteColour, string> = {
  [SiteColour.Line]: '--line',
  [SiteColour.Ink]: '--ink',
  [SiteColour.Muted]: '--ink-muted',
  [SiteColour.Faint]: '--ink-faint',
  [SiteColour.Wash]: '--wash',
  [SiteColour.Card]: '--card',
  [SiteColour.Red]: '--accent',
  [SiteColour.Gold]: '--builder-gold',
  [SiteColour.Blue]: '--builder-blue',
  [SiteColour.Halo]: '--line-halo',
};
const HALO_OPACITY: Record<Theme, number> = {
  [Theme.Paper]: 0.22,
  [Theme.Ink]: 0.2,
};

/** A variable on the page's root, as it reads in the theme now */
const readVariable = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const readPalette = (): SitePalette => {
  const colours = Object.fromEntries(
    Object.values(SiteColour).map(colour => [
      colour,
      readVariable(COLOUR_VARIABLE[colour]),
    ]),
  ) as Record<SiteColour, string>;
  return {colours, haloOpacity: HALO_OPACITY[readTheme()]};
};

/** The site's faces, by the names the root layout gives them, each with a stand-in */
const readFonts = (): SiteFonts => {
  const familyOf = (variable: string, standIn: string) =>
    [readVariable(variable), standIn].filter(Boolean).join(', ');
  return {
    serif: familyOf('--font-source-serif', 'Georgia, serif'),
    mono: familyOf('--font-geist-mono', 'monospace'),
  };
};

/**
 * Load the first face of a list, the site's own. The ones after it are
 * stand-ins from the reader's system: one it doesn't have would fail the lot.
 */
const loadFirstFace = (families: string) =>
  document.fonts.load(`1em ${families.split(',')[0]}`);

const readView = (layer: HTMLElement): SiteView => {
  const {clientWidth, clientHeight} = layer;
  const ratio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
  return {
    pixelWidth: Math.round(clientWidth * ratio),
    pixelHeight: Math.round(clientHeight * ratio),
    layoutKind:
      clientWidth >= WIDE_FROM ? SiteLayoutKind.Wide : SiteLayoutKind.Narrow,
  };
};

/** The building site drawing now, which tests read the clock of */
let current: Worker | undefined;

/**
 * Draws the building site in `layer`, on two canvases of its own, one over
 * the other. The page draws the lower one, whatever never moves, with the
 * page's fonts. A worker draws the moving parts on the upper one
 * (buildingSite.worker.ts), so no frame runs on the page's main thread.
 * Nothing moves until a mode is set. Null when the browser can't draw this way.
 */
export const startBuildingSite = (layer: HTMLElement) => {
  if (!canDrawInWorker()) return null;
  const addCanvas = () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 size-full';
    layer.append(canvas);
    return canvas;
  };
  const backdrop = addCanvas();
  const moving = addCanvas();
  const worker = new Worker(
    new URL('./buildingSite.worker.ts', import.meta.url),
    {type: 'module'},
  );
  current = worker;
  const post = (
    message: ToBuildingSiteWorkerMessage,
    transfer: Transferable[] = [],
  ) => worker.postMessage(message, transfer);

  let view = readView(layer);
  let palette = readPalette();

  const paintBackdrop = () => {
    const {pixelWidth, pixelHeight, layoutKind} = view;
    const layout = SITE_LAYOUT[layoutKind];
    const {width, height} = layout;
    // Setting its size clears it
    backdrop.width = pixelWidth;
    backdrop.height = pixelHeight;
    const context = backdrop.getContext('2d')!;
    context.scale(pixelWidth / width, pixelHeight / height);
    drawBackdrop(createPencil(context, palette), layout, readFonts());
  };

  paintBackdrop();
  const canvas = moving.transferControlToOffscreen();
  post({type: ToBuildingSiteWorker.Start, canvas, view, palette}, [canvas]);

  // The signs again, once the faces they are set in have loaded, or failed to
  let isStopped = false;
  void Promise.allSettled(Object.values(readFonts()).map(loadFirstFace)).then(
    () => {
      if (!isStopped) paintBackdrop();
    },
  );

  const unsubscribe = subscribeToTheme(() => {
    palette = readPalette();
    paintBackdrop();
    post({type: ToBuildingSiteWorker.Theme, palette});
  });
  const observer = new ResizeObserver(() => {
    const {pixelWidth, pixelHeight} = view;
    view = readView(layer);
    // The first call only says the size it started at
    if (view.pixelWidth === pixelWidth && view.pixelHeight === pixelHeight) {
      return;
    }
    paintBackdrop();
    post({type: ToBuildingSiteWorker.Resize, view});
  });
  observer.observe(layer);

  return {
    setMode: (mode: SiteMode) => post({type: ToBuildingSiteWorker.Mode, mode}),
    stop: () => {
      isStopped = true;
      observer.disconnect();
      unsubscribe();
      worker.terminate();
      if (current === worker) current = undefined;
      backdrop.remove();
      moving.remove();
    },
  };
};

/**
 * Tests only: where the building site's clock stands, in seconds, after
 * moving it on by `moveOn`.
 */
export const readBuildingSiteClock = (moveOn = 0): Promise<number> =>
  new Promise((resolve, reject) => {
    if (!current) {
      reject(new Error('No building site is on the page'));
      return;
    }
    current.addEventListener(
      'message',
      ({data: {clock}}: MessageEvent<BuildingSiteClock>) => resolve(clock),
      {once: true},
    );
    const message: ToBuildingSiteWorkerMessage = {
      type: ToBuildingSiteWorker.Clock,
      moveOn,
    };
    current.postMessage(message);
  });
