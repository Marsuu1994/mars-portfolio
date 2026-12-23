// Spec: design/specs/common/page-skeleton.md
import {describe, expect, it} from 'vitest';
import {memoryStorage} from '../../../../test/memoryStorage';
import {
  PICKED_THEME_KEY,
  THEME_ATTRIBUTE,
  Theme,
  restorePickedTheme,
} from './currentTheme';

/** The page's root element: only the theme it is given */
const pageRoot = () => {
  const attributes = new Map<string, string>();
  return {
    setAttribute: (name: string, value: string) => {
      attributes.set(name, value);
    },
    removeAttribute: (name: string) => {
      attributes.delete(name);
    },
    theme: () => attributes.get(THEME_ATTRIBUTE) ?? null,
  };
};

const restore = (storage: Storage, navigationType: NavigationTimingType) => {
  const root = pageRoot();
  restorePickedTheme(
    storage,
    navigationType,
    root,
    PICKED_THEME_KEY,
    THEME_ATTRIBUTE,
    Object.values(Theme),
  );
  return root.theme();
};

describe('the theme picked in a tab', () => {
  it('page-skeleton:ST-4 page-skeleton:ST-4-1 a page opened from a link, or loaded again by the browser’s Back, opens in the theme picked on an earlier page', () => {
    const storage = memoryStorage();
    storage.setItem(PICKED_THEME_KEY, Theme.Ink);
    expect(restore(storage, 'navigate')).toBe(Theme.Ink);
    expect(restore(storage, 'back_forward')).toBe(Theme.Ink);
  });

  it('page-skeleton:ST-4-2 a reload opens the page in the system theme, and forgets the theme picked', () => {
    const storage = memoryStorage();
    storage.setItem(PICKED_THEME_KEY, Theme.Ink);
    expect(restore(storage, 'reload')).toBeNull();
    expect(restore(storage, 'navigate')).toBeNull();
  });

  it('page-skeleton:ST-1 with no theme picked in the tab, a page opens in the system theme', () => {
    const storage = memoryStorage();
    expect(restore(storage, 'navigate')).toBeNull();
    storage.setItem(PICKED_THEME_KEY, 'sepia');
    expect(restore(storage, 'navigate')).toBeNull();
  });
});
