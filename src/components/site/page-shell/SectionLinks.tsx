import type {Section} from '@/content/sections';
import {HEADER_NAV_LABEL} from './constants';
import {HeaderLink} from './HeaderLink';

interface SectionLinksProps {
  sections: readonly Section[];
  currentIndex: number;
}

/** The home page's links in the header, one for each section. */
export const SectionLinks = ({sections, currentIndex}: SectionLinksProps) => (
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
);
