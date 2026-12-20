'use client';

import {useEffect, useLayoutEffect} from 'react';
import {tabStorage, takeSpotToReturnTo} from './spotLeft';

/**
 * On the home page: when a way back brought the reader here, jump to the
 * spot they left as soon as the page runs, with no smooth scroll. Any
 * visit forgets the spot (takeSpotToReturnTo), the browser's Back included.
 */
export const ReturnToSpot = () => {
  useLayoutEffect(() => {
    const storage = tabStorage();
    const spot = storage && takeSpotToReturnTo(storage);
    if (spot !== null) {
      window.scrollTo({top: spot, behavior: 'instant'});
    }
  }, []);

  // The browser's Back can bring the page back as it was without running it
  // again, so the spot is forgotten then too
  useEffect(() => {
    const forgetOnRestore = ({persisted}: PageTransitionEvent) => {
      const storage = tabStorage();
      if (persisted && storage) {
        takeSpotToReturnTo(storage);
      }
    };
    window.addEventListener('pageshow', forgetOnRestore);
    return () => window.removeEventListener('pageshow', forgetOnRestore);
  }, []);

  return null;
};
