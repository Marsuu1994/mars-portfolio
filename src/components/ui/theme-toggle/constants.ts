import type {CSSProperties} from 'react';
import {Theme} from '../theme/currentTheme';

/** What the seal says in each theme: 墨 (ink) on paper, 纸 (paper) on ink. */
export const SEAL_GLYPH: Record<Theme, string> = {
  [Theme.Paper]: '墨',
  [Theme.Ink]: '纸',
};

/** The hint that shows while a pointer rests on the seal */
export const SEAL_HINT = 'Switch paper and ink';

/** The seal's accessible name: the theme a press switches to */
export const SEAL_LABEL: Record<Theme, string> = {
  [Theme.Paper]: 'Switch to ink theme',
  [Theme.Ink]: 'Switch to paper theme',
};

/** The gap between the seal and its hint, in pixels */
export const SEAL_HINT_OFFSET = 10;

/**
 * While this class is on <html>, every colour fades to the new theme
 * (globals.css). It comes off once the fade is done, plus a little slack.
 */
export const THEME_FADING_CLASS = 'theme-fading';
export const THEME_FADE_MS = 450;
export const THEME_FADE_SLACK_MS = 50;

/** The rough-edged filter that makes the seal look stamped */
export const SEAL_ROUGH_FILTER_ID = 'seal-rough';
/** The seal's face points its `--seal-filter` at it (ThemeToggle) */
export const SEAL_FILTER_STYLE = {
  '--seal-filter': `url(#${SEAL_ROUGH_FILTER_ID})`,
} as CSSProperties;
