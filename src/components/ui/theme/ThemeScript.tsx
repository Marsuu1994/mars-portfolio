import {
  PICKED_THEME_KEY,
  THEME_ATTRIBUTE,
  restorePickedTheme,
} from './currentTheme';

/**
 * The script itself: the navigation's type tells a reload from a link or the
 * browser's Back. A browser that refuses the storage opens the page in the
 * system's theme.
 */
const RESTORE_PICKED_THEME = `(() => {
  try {
    const navigation = performance.getEntriesByType('navigation')[0];
    (${restorePickedTheme.toString()})(window.sessionStorage, navigation ? navigation.type : 'navigate', document.documentElement, ${JSON.stringify(PICKED_THEME_KEY)}, ${JSON.stringify(THEME_ATTRIBUTE)});
  } catch {}
})();`;

/**
 * In every page's head: the browser runs this before it paints anything, so
 * a page opened from another in the same tab shows the theme picked there
 * from its first paint (restorePickedTheme).
 */
export const ThemeScript = () => (
  <script dangerouslySetInnerHTML={{__html: RESTORE_PICKED_THEME}} />
);
