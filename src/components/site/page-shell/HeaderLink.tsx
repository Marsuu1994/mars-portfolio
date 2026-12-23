import {classNames} from '@/components/ui/classNames';
import type {Section} from '@/content/sections';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';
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
      className={classNames(
        FOCUS_RING,
        // Small text on one line
        'relative block py-1.5 text-[13px] tracking-[0.02em] whitespace-nowrap no-underline',
        // Muted, darkening over 0.2 s when pointed at (desktop only: `hover:`)
        'text-ink-muted transition-[color] duration-200 ease-[ease] hover:text-ink',
        // The current section's link: dark, with a red underline
        'current:text-ink current:after:absolute current:after:inset-x-0 current:after:-bottom-0.5 current:after:h-px current:after:bg-accent',
        // Smaller on a phone, so the five fit from 360px up
        'max-phone:text-[12.5px] max-[361px]:text-[11.5px] max-[361px]:tracking-normal',
      )}
    >
      {section.navLabel}
    </a>
  </li>
);
