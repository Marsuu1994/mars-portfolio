/**
 * The page's theme lives only on `<html data-theme>` (`.claude/rules/project/design.md › Themes`).
 * With no attribute the page follows the system's light or dark setting; the
 * seal sets the attribute, for this visit only. The seal and the fireworks
 * both read the theme from here.
 */
export enum Theme {
  Paper = 'paper',
  Ink = 'ink',
}

const THEME_ATTRIBUTE = 'data-theme';
const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

const isTheme = (value: string | null): value is Theme =>
  value === Theme.Paper || value === Theme.Ink;

/** The theme the page shows now: the one picked, or else the system's. */
export const readTheme = (): Theme => {
  const picked = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (isTheme(picked)) return picked;
  return window.matchMedia(SYSTEM_DARK_QUERY).matches ? Theme.Ink : Theme.Paper;
};

/** Pick a theme for the rest of the visit. */
export const pickTheme = (theme: Theme) => {
  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
};

/** Calls `onChange` when the system's light or dark setting changes. */
export const subscribeToSystemTheme = (onChange: () => void) => {
  const systemDark = window.matchMedia(SYSTEM_DARK_QUERY);
  systemDark.addEventListener('change', onChange);
  return () => systemDark.removeEventListener('change', onChange);
};

/** Calls `onChange` whenever the theme the page shows may have changed. */
export const subscribeToTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [THEME_ATTRIBUTE],
  });
  const unsubscribeFromSystem = subscribeToSystemTheme(onChange);
  return () => {
    observer.disconnect();
    unsubscribeFromSystem();
  };
};
