'use client';

import {useEffect, useRef, useState} from 'react';

/**
 * A toast that shows for `durationMs`, then goes by itself. Showing it while
 * it is already there starts its time again, so there is only ever one.
 */
export const useTimedToast = (durationMs: number) => {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const show = () => {
    window.clearTimeout(timerRef.current);
    setOpen(true);
    timerRef.current = window.setTimeout(() => setOpen(false), durationMs);
  };

  return {open, setOpen, show};
};
