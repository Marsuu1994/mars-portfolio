import {classNames} from '@/components/ui/classNames';
import type {ProductCase} from '@/content/productSection';
import {VIEW_MORE_LABEL} from './constants';

interface CaseTextProps {
  productCase: ProductCase;
  /** Whether this is the case the card shows now */
  isCurrent: boolean;
  onViewMore: () => void;
}

/**
 * A case's text: its title with View more at the end of the same line, and
 * its description, cut at two lines. Every case's text sits in the same
 * place in the card, and only the current one shows, so the card's height
 * is that of its tallest text.
 */
export const CaseText = ({
  productCase: {title, description},
  isCurrent,
  onViewMore,
}: CaseTextProps) => (
  <div
    aria-hidden={!isCurrent}
    className={classNames(
      'col-start-1 row-start-1 flex min-w-0 flex-col gap-1.5 px-3.5 pt-3 pb-3.5',
      // Fades in over 0.25 s when its case becomes current, and out the same way
      isCurrent
        ? 'visible opacity-100 transition-opacity duration-250 ease-[ease]'
        : 'invisible opacity-0 [transition:opacity_0.25s_ease,visibility_0s_linear_0.25s]',
    )}
  >
    <div className="flex min-w-0 items-baseline justify-between gap-3">
      <h3 className="m-0 min-w-0 text-[16px] leading-[1.3] font-semibold tracking-[-0.005em] text-ink">
        {title}
      </h3>
      {/* A button until the detail pages exist (#14); then a link to the case's page */}
      <button
        type="button"
        tabIndex={isCurrent ? 0 : -1}
        onClick={onViewMore}
        className={classNames(
          // Small red text, like the Work section's read-more link
          'shrink-0 cursor-pointer border-0 bg-transparent p-0 text-[12px] leading-[1.3] tracking-[0.02em] whitespace-nowrap text-accent',
          // Underlined while pointed at (desktop only: `hover:`)
          'hover:underline hover:underline-offset-3',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        )}
      >
        {VIEW_MORE_LABEL} <span aria-hidden="true">→</span>
      </button>
    </div>
    <p className="m-0 line-clamp-2 text-[13.5px] leading-normal text-ink-muted">
      {description}
    </p>
  </div>
);
