import {classNames} from '../classNames';
import {BRAND_NAME, FOCUS_RING} from './constants';

interface BrandProps {
  /** Where it leads */
  href: string;
  /** Its accessible name, which says where it leads */
  label: string;
}

/** The brand at the header's left: a red dot and the name, which a phone leaves out. */
export const Brand = ({href, label}: BrandProps) => (
  <a
    href={href}
    aria-label={label}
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
