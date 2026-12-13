import type {Section} from '@/content/sections';
import {Brand} from '@/components/ui/page-frame/Brand';
import {HeaderBar} from '@/components/ui/page-frame/HeaderBar';
import {ThemeToggle} from '@/components/ui/theme-toggle/ThemeToggle';
import {BRAND_LABEL, HEADER_NAV_LABEL} from './constants';
import {HeaderLink} from './HeaderLink';
import {sectionHref} from './sectionNames';

interface SiteHeaderProps {
  sections: readonly Section[];
  currentIndex: number;
}

/** The home page's bar at the top: the brand, a link for each section, and the seal. */
export const SiteHeader = ({sections, currentIndex}: SiteHeaderProps) => (
  <HeaderBar>
    {/* The brand leads to the first section */}
    <Brand href={sectionHref(sections[0])} label={BRAND_LABEL} />
    <nav aria-label={HEADER_NAV_LABEL}>
      <ul className="m-0 flex list-none gap-[26px] p-0 max-phone:gap-4 max-[361px]:gap-[11px]">
        {sections.map((section, index) => (
          <HeaderLink
            key={section.id}
            section={section}
            isCurrent={index === currentIndex}
          />
        ))}
      </ul>
    </nav>
    <ThemeToggle />
  </HeaderBar>
);
