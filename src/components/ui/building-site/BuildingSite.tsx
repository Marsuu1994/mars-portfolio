'use client';

import * as Toggle from '@radix-ui/react-toggle';
import {useEffect, useRef, useState} from 'react';
import {classNames} from '../classNames';
import {REDUCED_MOTION_QUERY} from '../motion';
import {useInWindowAndFocused} from '../useInWindowAndFocused';
import {useMediaQuery} from '../useMediaQuery';
import {startBuildingSite} from './buildingSiteHost';
import {SiteMode} from './buildingSiteMessages';
import {SITE_LABEL} from './constants';

/**
 * A building site drawn in pencil, for a place on the site whose content
 * isn't written yet. It plays while any of it is in the window and the window
 * has focus, and a click pauses it until the next click. Under reduced motion
 * it stands still, and a click does nothing.
 */
export const BuildingSite = () => {
  const layerRef = useRef<HTMLSpanElement>(null);
  const siteRef = useRef<ReturnType<typeof startBuildingSite>>(undefined);
  const [isPausedByReader, setIsPausedByReader] = useState(false);
  const isStill = useMediaQuery(REDUCED_MOTION_QUERY);
  const isInWindowAndFocused = useInWindowAndFocused(layerRef, 0);

  const readMode = () => {
    if (isStill) return SiteMode.Still;
    return isInWindowAndFocused && !isPausedByReader
      ? SiteMode.Playing
      : SiteMode.Paused;
  };
  const mode = readMode();

  useEffect(() => {
    const site = startBuildingSite(layerRef.current!);
    siteRef.current = site;
    return site.stop;
  }, []);

  useEffect(() => siteRef.current!.setMode(mode), [mode]);

  return (
    <div className="@container">
      <Toggle.Root
        pressed={isPausedByReader}
        onPressedChange={setIsPausedByReader}
        disabled={isStill}
        aria-label={SITE_LABEL}
        className={classNames(
          // As wide as its place, in the shape of the layout that fits: narrow, or wide from 512px (WIDE_FROM)
          'relative block aspect-[358/336] w-full @lg:aspect-[680/352]',
          'cursor-pointer disabled:cursor-default',
          // No grey flash on a tap
          '[-webkit-tap-highlight-color:transparent]',
          'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
        )}
      >
        <span
          ref={layerRef}
          className={classNames(
            'absolute inset-0',
            // What comes and goes at the sides fades there instead of being cut
            '[mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-12px),transparent)]',
          )}
        />
      </Toggle.Root>
    </div>
  );
};
