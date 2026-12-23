'use client';

import {useEffect} from 'react';
import {RETURN_KEY, SPOT_KEY} from './constants';
import {tabStorage, takeSpotToReturnTo} from './spotLeft';

/**
 * On the home page: the browser's Back can bring the page back as it was,
 * without reading it again, so OpenAtSpotLeft doesn't run. The spot is
 * forgotten then too.
 */
export const ForgetSpotOnRestore = () => {
  useEffect(() => {
    const forgetOnRestore = ({persisted}: PageTransitionEvent) => {
      const storage = tabStorage();
      if (persisted && storage) {
        takeSpotToReturnTo(storage, SPOT_KEY, RETURN_KEY);
      }
    };
    window.addEventListener('pageshow', forgetOnRestore);
    return () => window.removeEventListener('pageshow', forgetOnRestore);
  }, []);

  return null;
};
