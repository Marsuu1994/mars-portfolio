'use client';

import {useRef} from 'react';
import type {Section} from '@/content/sections';
import {BRAND_LABEL} from './constants';
import {ProgressRail} from './ProgressRail';
import {SectionLinks} from './SectionLinks';
import {SiteHeader} from './SiteHeader';
import {sectionHref} from './sectionNames';
import {useSectionScroll} from './useSectionScroll';

interface HomeChromeProps {
  sections: readonly Section[];
}

/**
 * The home page's header, with a link for each section, and its rail. Both
 * follow the one scroll listener, which tells them which section is current.
 */
export const HomeChrome = ({sections}: HomeChromeProps) => {
  const fillRef = useRef<HTMLDivElement>(null);
  const {currentIndex, positions} = useSectionScroll(sections, fillRef);

  return (
    <>
      <SiteHeader brandHref={sectionHref(sections[0])} brandLabel={BRAND_LABEL}>
        <SectionLinks sections={sections} currentIndex={currentIndex} />
      </SiteHeader>
      <ProgressRail
        sections={sections}
        currentIndex={currentIndex}
        positions={positions}
        fillRef={fillRef}
      />
    </>
  );
};
