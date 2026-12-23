import {RETURN_KEY, SPOT_KEY} from './constants';

/**
 * The spot the reader left: how far down the home page was scrolled when a
 * View more took them to a page of its own. It's kept in the tab's session
 * storage, so a page opened from its address, or in a new tab, has none.
 */

/** The tab's session storage, or nothing where the browser refuses it */
export const tabStorage = (): Storage | null => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

/** A click that opens a link in this tab, with no key held */
export const isPlainClick = ({
  button,
  metaKey,
  ctrlKey,
  shiftKey,
  altKey,
}: MouseEvent) => button === 0 && !metaKey && !ctrlKey && !shiftKey && !altKey;

/** Keep the spot the reader is leaving, in place of any older one */
export const rememberSpot = (storage: Storage, scrollY: number) => {
  storage.setItem(SPOT_KEY, String(Math.round(scrollY)));
};

/**
 * Ask the home page to open at the spot left. Returns whether there is one:
 * with none, the way back goes to its section instead.
 */
export const askToReturnToSpot = (storage: Storage): boolean => {
  if (storage.getItem(SPOT_KEY) === null) {
    return false;
  }
  storage.setItem(RETURN_KEY, 'yes');
  return true;
};

/**
 * On the home page: the spot to open at, when a way back asked for it. Any
 * visit clears both the spot and the ask, so a spot from an older visit is
 * never returned to. It runs inline before the page first paints
 * (OpenAtSpotLeft), so it uses nothing from outside itself: the keys come in.
 */
export const takeSpotToReturnTo = (
  storage: Storage,
  spotKey: string,
  returnKey: string,
): number | null => {
  const asked = storage.getItem(returnKey) !== null;
  const spot = storage.getItem(spotKey);
  storage.removeItem(returnKey);
  storage.removeItem(spotKey);
  if (!asked || spot === null) {
    return null;
  }
  const top = Number(spot);
  return Number.isFinite(top) ? top : null;
};
