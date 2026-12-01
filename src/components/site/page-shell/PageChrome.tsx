'use client';

import {type ReactNode, useRef} from 'react';
import type {Section} from '@/content/sections';
import {ProgressRail} from './ProgressRail';
import {SiteHeader} from './SiteHeader';
import {useSectionScroll} from './useSectionScroll';

interface PageChromeProps {
  sections: readonly Section[];
  /** The page's sections, between the header and the rail */
  children: ReactNode;
}

/**
 * The header and the rail around the page's sections. Both follow the one
 * scroll listener, which tells them which section is current.
 */
export const PageChrome = ({sections, children}: PageChromeProps) => {
  const fillRef = useRef<HTMLDivElement>(null);
  const {currentIndex, positions} = useSectionScroll(sections, fillRef);

  return (
    <>
      <SiteHeader sections={sections} currentIndex={currentIndex} />
      {children}
      <ProgressRail
        sections={sections}
        currentIndex={currentIndex}
        positions={positions}
        fillRef={fillRef}
      />
    </>
  );
};
