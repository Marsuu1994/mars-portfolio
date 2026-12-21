'use client';

import {type ReactNode, useRef} from 'react';
import {SiteHeader} from '@/components/ui/page-frame/SiteHeader';
import type {Section} from '@/content/sections';
import {BRAND_LABEL} from './constants';
import {ProgressRail} from './ProgressRail';
import {SectionLinks} from './SectionLinks';
import {sectionHref} from './sectionNames';
import {useSectionScroll} from './useSectionScroll';

interface HomeChromeProps {
  sections: readonly Section[];
  /** The sheet, between the header and the rail */
  children: ReactNode;
}

/**
 * The home page's header, with a link for each section, and its rail around
 * the sheet. Both follow the one scroll listener, which tells them which
 * section is current.
 */
export const HomeChrome = ({sections, children}: HomeChromeProps) => {
  const fillRef = useRef<HTMLDivElement>(null);
  const {currentIndex, positions} = useSectionScroll(sections, fillRef);

  return (
    <>
      <SiteHeader brandHref={sectionHref(sections[0])} brandLabel={BRAND_LABEL}>
        <SectionLinks sections={sections} currentIndex={currentIndex} />
      </SiteHeader>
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
