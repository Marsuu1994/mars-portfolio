import type {Section} from '@/content/sections';
import {ThemeToggle} from '@/components/ui/theme-toggle/ThemeToggle';
import {
  BRAND_LABEL,
  BRAND_NAME,
  FOCUS_RING,
  HEADER_NAV_LABEL,
} from './constants';
import {HeaderLink} from './HeaderLink';
import {sectionHref} from './sectionNames';

interface SiteHeaderProps {
  sections: readonly Section[];
  currentIndex: number;
}

/** The bar at the top: the brand, a link for each section, and the seal. */
export const SiteHeader = ({sections, currentIndex}: SiteHeaderProps) => {
  /** The red dot and the name, which a phone leaves out; it leads to the first section. */
  const renderBrand = () => (
    <a
      href={sectionHref(sections[0])}
      aria-label={BRAND_LABEL}
      className={`${FOCUS_RING} mr-auto inline-flex shrink-0 items-center gap-2 text-[15px] font-semibold tracking-[0.01em] text-ink no-underline max-phone:gap-0`}
    >
      <span className="size-2 rounded-full bg-accent" />
      <span className="max-phone:hidden">{BRAND_NAME}</span>
    </a>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b border-hairline bg-desk-veil pt-[env(safe-area-inset-top,0px)] backdrop-blur-[10px]">
      <div className="sheet-column mx-auto flex h-14 items-center gap-6 pr-[max(24px,env(safe-area-inset-right,0px))] pl-[max(24px,env(safe-area-inset-left,0px))] max-phone:h-[50px] max-phone:gap-4 max-phone:pr-[max(16px,env(safe-area-inset-right,0px))] max-phone:pl-[max(16px,env(safe-area-inset-left,0px))]">
        {renderBrand()}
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
      </div>
    </header>
  );
};
