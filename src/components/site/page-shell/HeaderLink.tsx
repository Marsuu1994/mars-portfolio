import type {Section} from '@/content/sections';
import {FOCUS_RING} from './constants';
import {sectionHref} from './sectionNames';

interface HeaderLinkProps {
  section: Section;
  isCurrent: boolean;
}

/** A section's link in the header; the current one is darker and underlined in red. */
export const HeaderLink = ({section, isCurrent}: HeaderLinkProps) => (
  <li>
    <a
      href={sectionHref(section)}
      aria-current={isCurrent ? 'true' : undefined}
      className={`${FOCUS_RING} relative block py-1.5 text-[13px] tracking-[0.02em] whitespace-nowrap text-ink-muted no-underline transition-[color] duration-200 ease-[ease] hover:text-ink aria-[current=true]:text-ink aria-[current=true]:after:absolute aria-[current=true]:after:inset-x-0 aria-[current=true]:after:-bottom-0.5 aria-[current=true]:after:h-px aria-[current=true]:after:bg-accent max-phone:text-[12.5px] max-[361px]:text-[11.5px] max-[361px]:tracking-normal`}
    >
      {section.navLabel}
    </a>
  </li>
);
