import {startFireworksEngine} from './fireworksEngine';
import {
  FromFireworksWorker,
  type FromFireworksWorkerMessage,
  ToFireworksWorker,
  type ToFireworksWorkerMessage,
} from './fireworksMessages';

/**
 * The worker that draws the fireworks, off the page's main thread: it gets
 * the canvases once, then the page tells it what changes (fireworksHost.ts).
 */

const reply = (
  message: FromFireworksWorkerMessage,
  transfer: Transferable[] = [],
) => self.postMessage(message, {transfer});

let engine: ReturnType<typeof startFireworksEngine> | undefined;

self.addEventListener(
  'message',
  async ({data}: MessageEvent<ToFireworksWorkerMessage>) => {
    switch (data.type) {
      case ToFireworksWorker.Start: {
        const {canvases, still, isInk, viewport, layout} = data;
        engine = startFireworksEngine({
          canvases,
          still,
          isInk,
          viewport,
          layout,
          requestLayout: () => reply({type: FromFireworksWorker.NeedLayout}),
        });
        return;
      }
      case ToFireworksWorker.Resize:
        engine?.resize(data.viewport, data.layout);
        return;
      case ToFireworksWorker.Scroll:
        engine?.scroll(data.scrollY);
        return;
      case ToFireworksWorker.Layout:
        engine?.layout(data.layout);
        return;
      case ToFireworksWorker.Theme:
        engine?.theme(data.isInk);
        return;
      case ToFireworksWorker.Play:
        engine?.play();
        return;
      case ToFireworksWorker.Stand:
        engine?.stand();
        return;
      case ToFireworksWorker.Snapshot: {
        const frames = (await engine?.frames()) ?? [];
        const bitmaps = frames.filter(frame => frame !== null);
        reply(
          {type: FromFireworksWorker.Snapshot, id: data.id, frames},
          bitmaps,
        );
        return;
      }
      default: {
        const unhandled: never = data;
        throw new Error(`Unhandled fireworks message: ${String(unhandled)}`);
      }
    }
  },
);
