import {classNames} from '@/components/ui/classNames';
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
      className={classNames(
        FOCUS_RING,
        // Pushed to the left, the dot and the name side by side
        'mr-auto inline-flex shrink-0 items-center gap-2 max-phone:gap-0',
        'text-[15px] font-semibold tracking-[0.01em] text-ink no-underline',
      )}
    >
      <span className="size-2 rounded-full bg-accent" />
      <span className="max-phone:hidden">{BRAND_NAME}</span>
    </a>
  );

  return (
    <header
      className={classNames(
        // Fixed across the top, above the page and the rail
        'fixed inset-x-0 top-0 z-20 pt-[env(safe-area-inset-top,0px)]',
        // The desk seen through a blur, with a hairline below
        'border-b border-hairline bg-desk-veil backdrop-blur-[10px]',
      )}
    >
      <div
        className={classNames(
          // As wide as the sheet, its parts in one row
          'sheet-column mx-auto flex items-center',
          // Roomier on desktop, tighter on a phone
          'h-14 gap-6 gutter-6 max-phone:h-[50px] max-phone:gap-4 max-phone:gutter-4',
        )}
      >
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
