/**
 * Sizes and colours the demo draws with. The app and Claude colours are
 * stand-ins for the real screenshots and the redrawn chat; the video looks the
 * same in either of the site's themes, so none of this follows a theme.
 */

import {FontFamily} from './fonts';

/** The screens are drawn at their real size, then scaled into their frames. */
export const LAPTOP_SCREEN = {width: 1280, height: 800};
export const PHONE_SCREEN = {width: 390, height: 844};

/** The three versions the site embeds; see Root. */
export const COMPOSITION_SIZE = {
  wide: {width: 1920, height: 1080},
  desktopOnly: {width: 1920, height: 1200},
  mobileOnly: {width: 1080, height: 1920},
};

/** Frames a screen takes to fade in, a chat line to rise, a press ring to fade. */
export const FADE_FRAMES = 9;
export const PRESS_FRAMES = 12;
/** Frames the cursor takes to reach its next target. */
export const CURSOR_TRAVEL_FRAMES = 15;

/** The site's fonts, loaded in fonts.ts; the rest of each stack is never reached in a render. */
export const FONT_SANS = `"${FontFamily.Sans}", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`;
export const FONT_MONO = `"${FontFamily.Mono}", ui-monospace, Menlo, monospace`;

export const DEVICE_COLORS = {
  bezel: '#0d0d0e',
  bezelEdge: '#3a3b3e',
  baseTop: '#d9dade',
  baseBottom: '#8f9198',
};

export const DESKTOP_COLORS = {
  wallpaperTop: '#c8bba6',
  wallpaperBottom: '#8a7860',
  menuBar: 'rgba(250, 247, 240, 0.55)',
  dock: 'rgba(250, 247, 240, 0.5)',
  titleBar: '#ebe6dc',
  address: 'rgba(255, 255, 255, 0.75)',
  addressText: '#5d5a55',
  icon: '#d7d1c6',
  browser: '#4a7fc1',
  text: '#2b2a28',
};

export const APP_COLORS = {
  page: '#f7efe3',
  panel: '#efe5d5',
  selected: '#e5d7c4',
  ink: '#181f2f',
  muted: '#6b6a72',
  line: 'rgba(24, 31, 47, 0.12)',
  primary: '#0e6f81',
  habit: '#0e6f81',
  project: '#6e43bf',
  oneOff: '#ac5107',
  done: '#05773b',
};

export const CLAUDE_COLORS = {
  page: '#faf9f5',
  sidebar: '#f2f0e9',
  ink: '#29261f',
  muted: '#8a857c',
  bubble: '#efece3',
  line: '#e4e0d6',
  accent: '#c96442',
  card: '#ffffff',
};

/** Stand-in for the blurred desk photo behind the devices (spike Q7). */
export const BACKDROP = {
  base: '#6f6556',
  light: 'rgba(255, 244, 214, 0.9)',
  plant: 'rgba(84, 110, 74, 0.75)',
  shadow: 'rgba(60, 42, 28, 0.8)',
  top: '#b8ad9a',
  bottom: '#6e5a44',
};
