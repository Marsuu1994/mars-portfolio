/**
 * The page's theme lives only on `<html data-theme>` (`.claude/rules/project/design.md › Themes`).
 * With no attribute the page follows the system's light or dark setting; the
 * seal sets the attribute. The tab keeps the theme picked, so the next page
 * opens in it, until the reader reloads. The seal and the fireworks both read
 * the theme from here.
 */
export enum Theme {
  Paper = 'paper',
  Ink = 'ink',
}

export const THEME_ATTRIBUTE = 'data-theme';
/** Where the tab keeps the theme picked with the seal */
export const PICKED_THEME_KEY = 'picked-theme';
const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

const isTheme = (value: string | null): value is Theme =>
  value === Theme.Paper || value === Theme.Ink;

/** The theme the page shows now: the one picked, or else the system's. */
export const readTheme = (): Theme => {
  const picked = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (isTheme(picked)) return picked;
  return window.matchMedia(SYSTEM_DARK_QUERY).matches ? Theme.Ink : Theme.Paper;
};

/** Pick a theme for this page, and for the pages the tab opens next. */
export const pickTheme = (theme: Theme) => {
  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
  try {
    window.sessionStorage.setItem(PICKED_THEME_KEY, theme);
  } catch {
    // A browser that refuses the storage keeps the theme on this page only
  }
};

/**
 * As a page opens: put back the theme picked on an earlier page of this tab,
 * or forget it when the reader reloaded. With no theme picked, the page follows
 * the system. Every value restorePickedTheme needs comes in as an argument, so
 * it can run inline before the page first paints (ThemeScript).
 */
export const restorePickedTheme = (
  storage: Storage,
  navigationType: NavigationTimingType,
  root: Pick<Element, 'setAttribute' | 'removeAttribute'>,
  storageKey: string,
  attribute: string,
  themes: readonly string[],
) => {
  if (navigationType === 'reload') storage.removeItem(storageKey);
  const picked = storage.getItem(storageKey);
  if (picked !== null && themes.includes(picked)) {
    root.setAttribute(attribute, picked);
  } else {
    root.removeAttribute(attribute);
  }
};

/**
 * The browser doesn't run the head script of a page its Back brought back as
 * it was, so restorePickedThemeOnReturn puts the tab's picked theme back on it.
 * With no theme picked, as after a reload, the page follows the system.
 */
export const restorePickedThemeOnReturn = () => {
  try {
    restorePickedTheme(
      window.sessionStorage,
      'back_forward',
      document.documentElement,
      PICKED_THEME_KEY,
      THEME_ATTRIBUTE,
      Object.values(Theme),
    );
  } catch {
    // A browser that refuses the storage keeps the page's theme as it was
  }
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
