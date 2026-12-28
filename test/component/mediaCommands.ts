/**
 * Browser commands a component test calls through `commands` from
 * `vitest/browser`, for what the page can't set itself: the system's light
 * or dark setting, and reduced motion.
 */
import type {BrowserCommand} from 'vitest/node';

interface Media {
  colorScheme?: 'light' | 'dark';
  reducedMotion?: 'reduce' | 'no-preference';
}

/** Sets the system's light or dark setting and its reduced-motion setting. */
const emulateMedia: BrowserCommand<[media: Media]> = async (context, media) => {
  if (!('page' in context)) throw new Error('Needs the Playwright provider');
  await context.page.emulateMedia(media);
};

export const mediaCommands = {emulateMedia};

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateMedia: (media: Media) => Promise<void>;
  }
}
