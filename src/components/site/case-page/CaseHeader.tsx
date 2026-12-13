import {classNames} from '@/components/ui/classNames';
import {Brand} from '@/components/ui/page-frame/Brand';
import {FOCUS_RING} from '@/components/ui/page-frame/constants';
import {HeaderBar} from '@/components/ui/page-frame/HeaderBar';
import {ThemeToggle} from '@/components/ui/theme-toggle/ThemeToggle';
import {BACK_TO_SECTION_LABEL, CASE_BRAND_LABEL} from './constants';

interface CaseHeaderProps {
  /** The home page's address */
  homeHref: string;
  /** The product section's address, on the home page */
  sectionHref: string;
}

/** A case page's bar at the top: the brand, the way back to Mars Workbench, and the seal. */
export const CaseHeader = ({homeHref, sectionHref}: CaseHeaderProps) => (
  <HeaderBar>
    <Brand href={homeHref} label={CASE_BRAND_LABEL} />
    <a
      href={sectionHref}
      className={classNames(
        FOCUS_RING,
        // Quiet text that darkens when pointed at (desktop only: `hover:`)
        'text-[13px] font-medium tracking-[0.01em] text-ink-muted no-underline hover:text-ink',
      )}
    >
      <span aria-hidden="true">←</span> {BACK_TO_SECTION_LABEL}
    </a>
    <ThemeToggle />
  </HeaderBar>
);
