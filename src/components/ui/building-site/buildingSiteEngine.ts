import {FRAME_MS, cancelFrame, planFrame, requestFrame} from '../frameRate';
import {type SiteView, SiteMode} from './buildingSiteMessages';
import {MAX_FRAME_STEP, SITE_LAYOUT, STILL_AT} from './constants';
import {drawSite} from './drawSite';
import {type SitePalette, createPencil} from './pencil';

interface EngineStart {
  canvas: OffscreenCanvas;
  view: SiteView;
  palette: SitePalette;
}

/**
 * Draws the building site's moving parts on `canvas`, in the worker that owns
 * it. Every picture comes from the clock alone. The clock moves on only while
 * the building site plays, in a frame loop of at most 60 frames a second, so
 * it goes on from where it paused. Nothing is drawn before the first mode is
 * set.
 */
export const startBuildingSiteEngine = ({
  canvas,
  view: firstView,
  palette: firstPalette,
}: EngineStart) => {
  const context = canvas.getContext('2d')!;
  let view = firstView;
  let palette = firstPalette;
  let mode: SiteMode | undefined;
  /** How far into its play the building site is, in seconds */
  let clock = 0;
  let frame = 0;
  /** When the last frame was drawn, and the beat frames are drawn on; none since it last started */
  let drawnAt: number | undefined;
  let lastFrame = Number.NEGATIVE_INFINITY;

  const render = () => {
    if (!mode) return;
    const {pixelWidth, pixelHeight, layoutKind} = view;
    const layout = SITE_LAYOUT[layoutKind];
    const {width, height} = layout;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, pixelWidth, pixelHeight);
    context.scale(pixelWidth / width, pixelHeight / height);
    drawSite(
      createPencil(context, palette),
      layout,
      mode === SiteMode.Still ? STILL_AT : clock,
    );
  };

  const tick = (timestamp: number) => {
    frame = requestFrame(tick);
    const {due, lastFrame: beat} = planFrame(timestamp, lastFrame, FRAME_MS);
    lastFrame = beat;
    if (!due) return;
    if (drawnAt !== undefined) {
      clock += Math.min(MAX_FRAME_STEP, (timestamp - drawnAt) / 1000);
    }
    drawnAt = timestamp;
    render();
  };

  const resize = (nextView: SiteView) => {
    view = nextView;
    const {pixelWidth, pixelHeight} = view;
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    render();
  };

  resize(firstView);

  return {
    resize,
    /* The colours change at once, playing or not (page-skeleton spec MO-5). */
    theme: (nextPalette: SitePalette) => {
      palette = nextPalette;
      render();
    },
    setMode: (nextMode: SiteMode) => {
      if (nextMode === mode) return;
      mode = nextMode;
      cancelFrame(frame);
      drawnAt = undefined;
      render();
      if (mode === SiteMode.Playing) frame = requestFrame(tick);
    },
    /** Tests only: move the clock on by `seconds`, and say where it stands. */
    moveClockOn: (seconds: number) => {
      clock += seconds;
      return clock;
    },
  };
};
