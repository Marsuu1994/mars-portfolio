'use client';

import * as Toggle from '@radix-ui/react-toggle';
import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import {
  Theme,
  pickTheme,
  readTheme,
  restorePickedThemeOnReturn,
  subscribeToSystemTheme,
  subscribeToTheme,
} from '../theme/currentTheme';
import {classNames} from '../classNames';
import {Tooltip, TooltipCase, TooltipSide} from '../tooltip/Tooltip';
import {REDUCED_MOTION_QUERY} from '../motion';
import {
  SEAL_FILTER_STYLE,
  SEAL_GLYPH,
  SEAL_HINT,
  SEAL_HINT_OFFSET,
  SEAL_LABEL,
  SEAL_ROUGH_FILTER_ID,
  THEME_FADE_MS,
  THEME_FADE_SLACK_MS,
  THEME_FADING_CLASS,
} from './constants';
import {sealFont} from './sealFont';

/** The server can't know the system's theme; the seal reads it once mounted. */
const readServerTheme = () => null;

/**
 * The red seal that switches the page between paper and ink. The tab keeps
 * the theme picked for the pages it opens next (currentTheme.ts).
 * Its character follows the theme through CSS (`ink:`), so the first paint is
 * right before React's scripts run.
 */
export const ThemeToggle = () => {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    readTheme,
    readServerTheme,
  );
  const [stampCount, setStampCount] = useState(0);
  const fadeTimer = useRef<number | undefined>(undefined);

  /* Unmounted mid-fade, the page stops fading. */
  useEffect(
    () => () => {
      window.clearTimeout(fadeTimer.current);
      document.documentElement.classList.remove(THEME_FADING_CLASS);
    },
    [],
  );

  /*
   * A change of the system's setting switches the page at once (spec MO-5):
   * the colour transitions it sets off on links and dots end straight away.
   */
  useEffect(
    () =>
      subscribeToSystemTheme(() =>
        document
          .getAnimations()
          .filter(animation => animation instanceof CSSTransition)
          .forEach(transition => transition.finish()),
      ),
    [],
  );

  // A page the browser's Back restores as it was takes the tab's picked theme,
  // or the system's after a reload (spec ST-4-1, ST-4-2)
  useEffect(() => {
    const restoreOnReturn = ({persisted}: PageTransitionEvent) => {
      if (persisted) restorePickedThemeOnReturn();
    };
    window.addEventListener('pageshow', restoreOnReturn);
    return () => window.removeEventListener('pageshow', restoreOnReturn);
  }, []);

  const fadeColours = () => {
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const root = document.documentElement;
    root.classList.add(THEME_FADING_CLASS);
    window.clearTimeout(fadeTimer.current);
    fadeTimer.current = window.setTimeout(
      () => root.classList.remove(THEME_FADING_CLASS),
      THEME_FADE_MS + THEME_FADE_SLACK_MS,
    );
  };

  const switchTheme = () => {
    fadeColours();
    pickTheme(readTheme() === Theme.Ink ? Theme.Paper : Theme.Ink);
    setStampCount(count => count + 1);
  };

  return (
    <>
      <Tooltip
        label={SEAL_HINT}
        side={TooltipSide.Bottom}
        sideOffset={SEAL_HINT_OFFSET}
        letterCase={TooltipCase.AsWritten}
      >
        <Toggle.Root
          pressed={theme === Theme.Ink}
          onPressedChange={switchTheme}
          aria-label={SEAL_LABEL[theme ?? Theme.Paper]}
          className={classNames(
            'group size-8 shrink-0 cursor-pointer rounded-[3px]',
            'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
          )}
        >
          {/* A new key on each press restarts the stamp. */}
          <span
            key={stampCount}
            style={SEAL_FILTER_STYLE}
            className={classNames(
              sealFont.className,
              stampCount > 0 ? 'animate-stamp' : '',
              // A red square with its character in the middle
              'grid size-full place-items-center rounded-[3px] bg-accent opacity-92',
              'text-[17px] leading-none font-black text-on-accent',
              // Stamped: rough-edged and turned a little (no rough edge while focused)
              '[filter:var(--seal-filter)] [transform:rotate(-4deg)] group-focus-visible:[filter:none]',
              // Pointed at, it straightens and grows a little over 0.25 s; pressed, it shrinks
              'transition-transform duration-250 ease-[ease]',
              'group-hover:opacity-100 group-hover:[transform:rotate(-1deg)_scale(1.06)]',
              'group-active:[transform:rotate(-1deg)_scale(0.94)]',
            )}
          >
            <span className="ink:hidden">{SEAL_GLYPH[Theme.Paper]}</span>
            <span className="hidden ink:inline">{SEAL_GLYPH[Theme.Ink]}</span>
          </span>
        </Toggle.Root>
      </Tooltip>
      <svg className="absolute size-0" aria-hidden="true">
        <filter id={SEAL_ROUGH_FILTER_ID}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves={2}
            seed={4}
          />
          <feDisplacementMap in="SourceGraphic" scale={2.4} />
        </filter>
      </svg>
    </>
  );
};
