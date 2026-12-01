// The site's fonts, loaded from files in node_modules, so a render on any
// machine draws the same letters without reaching the network.
import {loadFont} from '@remotion/fonts';
import geistMonoUrl from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2';
import geistUrl from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2';

/** The families FONT_SANS and FONT_MONO in constants.ts name first. */
export enum FontFamily {
  Sans = 'Geist',
  Mono = 'Geist Mono',
}

/** Every weight of each variable font, from one file each. */
const VARIABLE_WEIGHTS = '100 900';

/**
 * Loads both fonts before any frame is captured: loadFont holds the render
 * until its font is ready, and stops it if a file fails to load.
 */
export const loadFonts = (): Promise<void[]> =>
  Promise.all([
    loadFont({
      family: FontFamily.Sans,
      url: geistUrl,
      weight: VARIABLE_WEIGHTS,
    }),
    loadFont({
      family: FontFamily.Mono,
      url: geistMonoUrl,
      weight: VARIABLE_WEIGHTS,
    }),
  ]);
