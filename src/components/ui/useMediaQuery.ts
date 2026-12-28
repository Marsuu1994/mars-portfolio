import {useSyncExternalStore} from 'react';

/** The server renders without a window, so it can't tell. */
const readOnServer = () => undefined;

/**
 * Whether the window matches a media query, such as `DESKTOP_QUERY`, kept up
 * to date as the window changes. It is `undefined` on the server and while the
 * page hydrates, before the window can be read.
 */
export const useMediaQuery = (query: string): boolean | undefined =>
  useSyncExternalStore(
    onChange => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    readOnServer,
  );
