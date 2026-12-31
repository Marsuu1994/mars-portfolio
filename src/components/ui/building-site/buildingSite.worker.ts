import {startBuildingSiteEngine} from './buildingSiteEngine';
import {
  type BuildingSiteClock,
  ToBuildingSiteWorker,
  type ToBuildingSiteWorkerMessage,
} from './buildingSiteMessages';

/**
 * The worker that draws the building site's moving parts, off the page's main
 * thread: it gets the canvas once, then the page tells it what changes
 * (buildingSiteHost.ts).
 */

let engine: ReturnType<typeof startBuildingSiteEngine> | undefined;

self.addEventListener(
  'message',
  ({data}: MessageEvent<ToBuildingSiteWorkerMessage>) => {
    switch (data.type) {
      case ToBuildingSiteWorker.Start:
        engine = startBuildingSiteEngine(data);
        return;
      case ToBuildingSiteWorker.Resize:
        engine?.resize(data.view);
        return;
      case ToBuildingSiteWorker.Theme:
        engine?.theme(data.palette);
        return;
      case ToBuildingSiteWorker.Mode:
        engine?.setMode(data.mode);
        return;
      case ToBuildingSiteWorker.Clock: {
        const answer: BuildingSiteClock = {
          clock: engine?.moveClockOn(data.moveOn) ?? 0,
        };
        self.postMessage(answer);
        return;
      }
      default: {
        const unhandled: never = data;
        throw new Error(`Unhandled message: ${String(unhandled)}`);
      }
    }
  },
);
